import { BadRequestException, ConflictException, Inject, Injectable } from '@nestjs/common';
import {
  AUTH_EMAIL_SENDER,
  AUTH_PASSWORD_HASHER,
  AUTH_SECRET_HASHER,
  AUTH_USER_AUTH_READER,
  AUTH_USER_AUTH_WRITER,
  AUTH_WORKER_DOCUMENT_STORAGE,
  AUTH_WORKER_SIGNUP_OTP_STORE,
} from '../../auth.tokens';
import type {
  PublicAuthRole,
  WorkerOnboardingPending,
  WorkerOtpVerificationPending,
} from '../../domain/auth-user.type';
import type { PasswordHasherPort } from '../ports/password-hasher.port';
import type { EmailSenderPort } from '../ports/email-sender.port';
import type { SecretHasherPort } from '../ports/secret-hasher.port';
import type { UserAuthReaderPort } from '../ports/user-auth-reader.port';
import type { UserAuthWriterPort } from '../ports/user-auth-writer.port';
import type { WorkerDocumentStoragePort } from '../ports/worker-document-storage.port';
import type { WorkerSignupOtpStorePort } from '../ports/worker-signup-otp-store.port';
import { randomBytes, randomInt, randomUUID } from 'node:crypto';
import { buildOtpEmailTemplate } from '../../infrastructure/email/fastcrew-email-templates';

const SIGNUP_OTP_EXPIRATION_SECONDS = 10 * 60;
const ALLOWED_PROFILE_IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

export interface RegisterCommand {
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
  role?: PublicAuthRole;
  referralCode?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  profileImageMimeType?: string;
}

@Injectable()
export class RegisterUseCase {
  constructor(
    @Inject(AUTH_USER_AUTH_READER)
    private readonly userAuthReader: UserAuthReaderPort,
    @Inject(AUTH_USER_AUTH_WRITER)
    private readonly userAuthWriter: UserAuthWriterPort,
    @Inject(AUTH_PASSWORD_HASHER)
    private readonly passwordHasher: PasswordHasherPort,
    @Inject(AUTH_EMAIL_SENDER)
    private readonly emailSender: EmailSenderPort,
    @Inject(AUTH_SECRET_HASHER)
    private readonly secretHasher: SecretHasherPort,
    @Inject(AUTH_WORKER_DOCUMENT_STORAGE)
    private readonly documentStorage: WorkerDocumentStoragePort,
    @Inject(AUTH_WORKER_SIGNUP_OTP_STORE)
    private readonly workerSignupOtpStore: WorkerSignupOtpStorePort,
  ) {}

  async execute(
    command: RegisterCommand,
  ): Promise<WorkerOnboardingPending | WorkerOtpVerificationPending> {
    if (command.password !== command.confirmPassword) {
      throw new BadRequestException('Password confirmation does not match');
    }

    const email = command.email.trim().toLowerCase();
    const username = command.username.trim().toLowerCase();
    const role = command.role ?? 'CUSTOMER';
    const incomingReferralCode = command.referralCode?.trim().toUpperCase();

    const emailInUse = await this.userAuthReader.findByIdentifier(email);
    if (emailInUse) {
      throw new ConflictException('Email is already in use');
    }

    const usernameInUse = await this.userAuthReader.findByIdentifier(username);
    if (usernameInUse) {
      throw new ConflictException('Username is already in use');
    }

    let referralOwnerId: string | undefined;
    if (incomingReferralCode) {
      const referralOwner = await this.userAuthReader.findByReferralCode(incomingReferralCode);
      if (!referralOwner) {
        throw new BadRequestException('Referral code is invalid');
      }
      referralOwnerId = referralOwner.id;
    }

    const profileImageMimeType = command.profileImageMimeType?.trim().toLowerCase();
    if (profileImageMimeType && !ALLOWED_PROFILE_IMAGE_MIME_TYPES.has(profileImageMimeType)) {
      throw new BadRequestException('Profile image MIME type is not supported');
    }
    const profileImageKey = profileImageMimeType
      ? `users/${username}/profile/${randomUUID()}`
      : undefined;
    const profileImageBucket = profileImageKey ? this.documentStorage.getBucketName() : undefined;
    const profileImageUploadTarget = profileImageKey
      ? await this.documentStorage.createUploadTarget({
          objectKey: profileImageKey,
          mimeType: profileImageMimeType!,
        })
      : undefined;

    const ownReferralCode = await this.generateUniqueReferralCode();

    const passwordHash = await this.passwordHasher.hash(command.password);
    const user = await this.userAuthWriter.createUser({
      email,
      username,
      referralCode: ownReferralCode,
      referredByUserId: referralOwnerId,
      referredCodeUsed: incomingReferralCode,
      passwordHash,
      role,
      firstName: command.firstName?.trim() || undefined,
      lastName: command.lastName?.trim() || undefined,
      phone: command.phone?.trim() || undefined,
      profileImageKey,
      profileImageBucket,
      profileImageMimeType,
    });

    if (user.role === 'WORKER' && !user.isAccountVerified) {
      return {
        onboardingRequired: true,
        nextStep: 'country',
        profileImageUpload: profileImageUploadTarget
          ? {
              uploadUrl: profileImageUploadTarget.uploadUrl,
              expiresInSeconds: profileImageUploadTarget.expiresInSeconds,
              objectKey: profileImageUploadTarget.objectKey,
              mimeType: profileImageMimeType!,
            }
          : undefined,
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          role: user.role,
          referralCode: user.referralCode,
          isAccountVerified: user.isAccountVerified,
          workerOnboardingStatus: user.workerOnboardingStatus ?? 'PENDING_COUNTRY',
        },
      };
    }

    const otpCode = randomInt(0, 1_000_000).toString().padStart(6, '0');
    const codeHash = this.secretHasher.hash(otpCode);
    const expiresAt = new Date(Date.now() + SIGNUP_OTP_EXPIRATION_SECONDS * 1000);
    await this.workerSignupOtpStore.invalidateActiveByUserAndPurpose(user.id, 'CUSTOMER_SIGNUP');
    await this.workerSignupOtpStore.createChallenge({
      userId: user.id,
      purpose: 'CUSTOMER_SIGNUP',
      codeHash,
      expiresAt,
    });
    const otpEmail = buildOtpEmailTemplate({
      otpCode,
      expiresInMinutes: Math.floor(SIGNUP_OTP_EXPIRATION_SECONDS / 60),
      contextLabel: 'Registro cliente',
    });
    await this.emailSender.send({
      to: user.email,
      subject: otpEmail.subject,
      text: otpEmail.text,
      html: otpEmail.html,
    });
    const isProd = (process.env.NODE_ENV || 'development') === 'production';

    return {
      verificationRequired: true,
      channel: 'otp',
      expiresInSeconds: SIGNUP_OTP_EXPIRATION_SECONDS,
      otpCode: isProd ? undefined : otpCode,
      profileImageUpload: profileImageUploadTarget
        ? {
            uploadUrl: profileImageUploadTarget.uploadUrl,
            expiresInSeconds: profileImageUploadTarget.expiresInSeconds,
            objectKey: profileImageUploadTarget.objectKey,
            mimeType: profileImageMimeType!,
          }
        : undefined,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        referralCode: user.referralCode,
        isAccountVerified: false,
        workerOnboardingStatus: user.workerOnboardingStatus,
      },
    };
  }

  private async generateUniqueReferralCode(): Promise<string> {
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const candidate = `FC${randomBytes(4).toString('hex').toUpperCase()}`;
      const exists = await this.userAuthReader.findByReferralCode(candidate);
      if (!exists) {
        return candidate;
      }
    }

    throw new ConflictException('Unable to generate unique referral code');
  }
}
