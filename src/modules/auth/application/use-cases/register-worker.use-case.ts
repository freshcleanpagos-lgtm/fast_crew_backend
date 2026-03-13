import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { randomBytes, randomInt } from 'node:crypto';
import {
  AUTH_EMAIL_SENDER,
  AUTH_PASSWORD_HASHER,
  AUTH_SECRET_HASHER,
  AUTH_USER_AUTH_READER,
  AUTH_USER_AUTH_WRITER,
  AUTH_WORKER_DOCUMENT_STORAGE,
  AUTH_WORKER_REGISTRATION_REPOSITORY,
} from '../../auth.tokens';
import type { WorkerRegistrationPendingVerification } from '../../domain/auth-user.type';
import type { WorkerCountry } from '../../domain/worker-onboarding.type';
import type { EmailSenderPort } from '../ports/email-sender.port';
import type { PasswordHasherPort } from '../ports/password-hasher.port';
import type { SecretHasherPort } from '../ports/secret-hasher.port';
import type { UserAuthReaderPort } from '../ports/user-auth-reader.port';
import type { UserAuthWriterPort } from '../ports/user-auth-writer.port';
import type { WorkerDocumentStoragePort } from '../ports/worker-document-storage.port';
import { REQUIRED_WORKER_DOCUMENT_TYPES } from '../../domain/worker-onboarding.type';
import type {
  RegisterWorkerDocumentInput,
  WorkerRegistrationRepositoryPort,
} from '../ports/worker-registration-repository.port';
import { buildOtpEmailTemplate } from '../../infrastructure/email/fastcrew-email-templates';

const SIGNUP_OTP_EXPIRATION_SECONDS = 10 * 60;

export interface RegisterWorkerCommand {
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  country: WorkerCountry;
  referralCode?: string;
  workerProfile: {
    workerType: string;
    serviceCategory: string;
    description: string;
    address: string;
    latitude?: number;
    longitude?: number;
  };
  laborInfo: {
    idNumber: string;
    experienceYears: number;
    specialties: string[];
  };
  bankInfo: {
    bankName?: string;
    accountType?: string;
    accountHolder: string;
    accountNumber: string;
    routingNumber?: string;
  };
  documents?: {
    profileImageKey?: string;
    idFrontKey?: string;
    idBackKey?: string;
    polizaKey?: string;
    arlKey?: string;
  };
}

@Injectable()
export class RegisterWorkerUseCase {
  constructor(
    @Inject(AUTH_USER_AUTH_READER)
    private readonly userAuthReader: UserAuthReaderPort,
    @Inject(AUTH_USER_AUTH_WRITER)
    private readonly userAuthWriter: UserAuthWriterPort,
    @Inject(AUTH_PASSWORD_HASHER)
    private readonly passwordHasher: PasswordHasherPort,
    @Inject(AUTH_SECRET_HASHER)
    private readonly secretHasher: SecretHasherPort,
    @Inject(AUTH_EMAIL_SENDER)
    private readonly emailSender: EmailSenderPort,
    @Inject(AUTH_WORKER_DOCUMENT_STORAGE)
    private readonly documentStorage: WorkerDocumentStoragePort,
    @Inject(AUTH_WORKER_REGISTRATION_REPOSITORY)
    private readonly workerRegistrationRepository: WorkerRegistrationRepositoryPort,
  ) {}

  async execute(command: RegisterWorkerCommand): Promise<WorkerRegistrationPendingVerification> {
    if (command.password !== command.confirmPassword) {
      throw new BadRequestException('Password confirmation does not match');
    }

    if (
      (command.workerProfile.latitude !== undefined &&
        command.workerProfile.longitude === undefined) ||
      (command.workerProfile.longitude !== undefined &&
        command.workerProfile.latitude === undefined)
    ) {
      throw new BadRequestException('Latitude and longitude must be sent together');
    }

    const email = command.email.trim().toLowerCase();
    const username = command.username.trim().toLowerCase();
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

    const profileImageMimeType = command.documents?.profileImageKey
      ? this.inferMimeType(command.documents.profileImageKey)
      : undefined;
    const documentBucket = this.documentStorage.getBucketName();
    const passwordHash = await this.passwordHasher.hash(command.password);
    const ownReferralCode = await this.generateUniqueReferralCode();
    const otpCode = randomInt(0, 1_000_000).toString().padStart(6, '0');
    const codeHash = this.secretHasher.hash(otpCode);
    const expiresAt = new Date(Date.now() + SIGNUP_OTP_EXPIRATION_SECONDS * 1000);

    const documents = this.buildWorkerDocuments(command.documents);
    const hasCompletedRequiredDocuments = this.hasCompletedRequiredDocuments(documents);

    const result = await this.workerRegistrationRepository.register({
      email,
      username,
      referralCode: ownReferralCode,
      referredByUserId: referralOwnerId,
      referredCodeUsed: incomingReferralCode,
      passwordHash,
      firstName: command.firstName?.trim() || undefined,
      lastName: command.lastName?.trim() || undefined,
      phone: command.phone?.trim() || undefined,
      profileImageKey: command.documents?.profileImageKey?.trim() || undefined,
      profileImageBucket: command.documents?.profileImageKey ? documentBucket : undefined,
      profileImageMimeType,
      country: command.country,
      workerType: command.workerProfile.workerType.trim(),
      serviceCategory: command.workerProfile.serviceCategory.trim(),
      description: command.workerProfile.description.trim(),
      addressText: command.workerProfile.address.trim(),
      latitude: command.workerProfile.latitude,
      longitude: command.workerProfile.longitude,
      idNumber: command.laborInfo.idNumber.trim(),
      experienceYears: command.laborInfo.experienceYears,
      specialties: command.laborInfo.specialties.map((item) => item.trim()).filter(Boolean),
      isCompany: command.workerProfile.workerType.trim().toLowerCase() !== 'independiente',
      bankName: command.bankInfo.bankName?.trim() || undefined,
      accountType: command.bankInfo.accountType?.trim() || undefined,
      accountHolderName: command.bankInfo.accountHolder.trim(),
      accountHolderDocumentNumber: command.laborInfo.idNumber.trim(),
      accountNumber: command.bankInfo.accountNumber.trim(),
      routingNumber: command.bankInfo.routingNumber?.trim() || '000000',
      otp: {
        purpose: 'WORKER_SIGNUP',
        codeHash,
        expiresAt,
      },
      documentBucket,
      documents,
      hasCompletedRequiredDocuments,
    });

    try {
      const otpEmail = buildOtpEmailTemplate({
        otpCode,
        expiresInMinutes: Math.floor(SIGNUP_OTP_EXPIRATION_SECONDS / 60),
        contextLabel: 'Registro worker',
      });
      await this.emailSender.send({
        to: result.user.email,
        subject: otpEmail.subject,
        text: otpEmail.text,
        html: otpEmail.html,
      });
    } catch {
      await this.userAuthWriter.deleteById(result.user.id);
      throw new InternalServerErrorException('Unable to complete worker registration');
    }

    const isProd = (process.env.NODE_ENV || 'development') === 'production';

    return {
      message: 'Worker registrado correctamente',
      verificationRequired: true,
      channel: 'otp',
      expiresInSeconds: SIGNUP_OTP_EXPIRATION_SECONDS,
      otpCode: isProd ? undefined : otpCode,
      user: result.user,
      workerProfile: result.workerProfile,
    };
  }

  private buildWorkerDocuments(
    input?: RegisterWorkerCommand['documents'],
  ): RegisterWorkerDocumentInput[] {
    if (!input) {
      return [];
    }

    const documents: RegisterWorkerDocumentInput[] = [];

    if (input.idFrontKey?.trim()) {
      documents.push({
        type: 'ID_FRONT',
        objectKey: input.idFrontKey.trim(),
        mimeType: this.inferMimeType(input.idFrontKey),
      });
    }

    if (input.idBackKey?.trim()) {
      documents.push({
        type: 'ID_BACK',
        objectKey: input.idBackKey.trim(),
        mimeType: this.inferMimeType(input.idBackKey),
      });
    }

    if (input.polizaKey?.trim()) {
      documents.push({
        type: 'LIABILITY_DOCUMENT',
        objectKey: input.polizaKey.trim(),
        mimeType: this.inferMimeType(input.polizaKey),
      });
    }

    if (input.arlKey?.trim()) {
      documents.push({
        type: 'ARL_OR_SOCIAL_SECURITY',
        objectKey: input.arlKey.trim(),
        mimeType: this.inferMimeType(input.arlKey),
      });
    }

    return documents;
  }

  private hasCompletedRequiredDocuments(documents: RegisterWorkerDocumentInput[]): boolean {
    const uploadedTypes = new Set(documents.map((document) => document.type));
    return REQUIRED_WORKER_DOCUMENT_TYPES.every((type) => uploadedTypes.has(type));
  }

  private inferMimeType(objectKey: string): string {
    const normalized = objectKey.trim().toLowerCase();

    if (normalized.endsWith('.jpg') || normalized.endsWith('.jpeg')) {
      return 'image/jpeg';
    }
    if (normalized.endsWith('.png')) {
      return 'image/png';
    }
    if (normalized.endsWith('.webp')) {
      return 'image/webp';
    }
    if (normalized.endsWith('.pdf')) {
      return 'application/pdf';
    }

    throw new BadRequestException(`Unsupported document extension for file: ${objectKey}`);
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
