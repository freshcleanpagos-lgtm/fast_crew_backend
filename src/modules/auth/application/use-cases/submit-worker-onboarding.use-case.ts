import { BadRequestException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { randomInt } from 'node:crypto';
import {
  AUTH_EMAIL_SENDER,
  AUTH_SECRET_HASHER,
  AUTH_USER_AUTH_READER,
  AUTH_WORKER_ONBOARDING_REPOSITORY,
  AUTH_WORKER_SIGNUP_OTP_STORE,
} from '../../auth.tokens';
import type { WorkerOtpVerificationPending } from '../../domain/auth-user.type';
import type { WorkerDocumentType } from '../../domain/worker-onboarding.type';
import type { EmailSenderPort } from '../ports/email-sender.port';
import type { SecretHasherPort } from '../ports/secret-hasher.port';
import type { UserAuthReaderPort } from '../ports/user-auth-reader.port';
import type { WorkerOnboardingRepositoryPort } from '../ports/worker-onboarding-repository.port';
import type { WorkerSignupOtpStorePort } from '../ports/worker-signup-otp-store.port';
import { buildOtpEmailTemplate } from '../../infrastructure/email/fastcrew-email-templates';

const WORKER_OTP_EXPIRATION_SECONDS = 10 * 60;
const REQUIRED_DOCUMENT_TYPES: WorkerDocumentType[] = [
  'ID_FRONT',
  'ID_BACK',
  'LIABILITY_DOCUMENT',
  'ARL_OR_SOCIAL_SECURITY',
];

@Injectable()
export class SubmitWorkerOnboardingUseCase {
  constructor(
    @Inject(AUTH_USER_AUTH_READER)
    private readonly userAuthReader: UserAuthReaderPort,
    @Inject(AUTH_WORKER_ONBOARDING_REPOSITORY)
    private readonly workerOnboardingRepository: WorkerOnboardingRepositoryPort,
    @Inject(AUTH_SECRET_HASHER)
    private readonly secretHasher: SecretHasherPort,
    @Inject(AUTH_EMAIL_SENDER)
    private readonly emailSender: EmailSenderPort,
    @Inject(AUTH_WORKER_SIGNUP_OTP_STORE)
    private readonly workerSignupOtpStore: WorkerSignupOtpStorePort,
  ) {}

  async execute(userId: string): Promise<WorkerOtpVerificationPending> {
    const user = await this.userAuthReader.findById(userId);
    if (!user || user.role !== 'WORKER') {
      throw new UnauthorizedException('Worker account is required');
    }

    if (user.isAccountVerified) {
      throw new BadRequestException('Worker is already verified');
    }

    await this.workerOnboardingRepository.ensureProfileForUser(user.id);
    const progress = await this.workerOnboardingRepository.getProgress(user.id);
    if (!progress) {
      throw new BadRequestException('Worker onboarding profile was not found');
    }

    const missingDocuments = REQUIRED_DOCUMENT_TYPES.filter(
      (type) => !progress.uploadedDocumentTypes.includes(type),
    );
    if (!progress.profile.country) {
      throw new BadRequestException('Country is required');
    }
    if (!progress.isLaborInfoComplete) {
      throw new BadRequestException('Labor information is incomplete');
    }
    if (!progress.hasBankAccount) {
      throw new BadRequestException('Bank information is required');
    }
    if (missingDocuments.length > 0) {
      throw new BadRequestException(`Missing required documents: ${missingDocuments.join(', ')}`);
    }

    await this.workerOnboardingRepository.setOnboardingStatus(user.id, 'PENDING_OTP');

    const otpCode = randomInt(0, 1_000_000).toString().padStart(6, '0');
    const codeHash = this.secretHasher.hash(otpCode);
    const expiresAt = new Date(Date.now() + WORKER_OTP_EXPIRATION_SECONDS * 1000);
    await this.workerSignupOtpStore.invalidateActiveByUserAndPurpose(user.id, 'WORKER_SIGNUP');
    await this.workerSignupOtpStore.createChallenge({
      userId: user.id,
      purpose: 'WORKER_SIGNUP',
      codeHash,
      expiresAt,
    });
    const otpEmail = buildOtpEmailTemplate({
      otpCode,
      expiresInMinutes: Math.floor(WORKER_OTP_EXPIRATION_SECONDS / 60),
      contextLabel: 'Verificación worker',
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
      expiresInSeconds: WORKER_OTP_EXPIRATION_SECONDS,
      otpCode: isProd ? undefined : otpCode,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        referralCode: user.referralCode,
        isAccountVerified: false,
        workerOnboardingStatus: 'PENDING_OTP',
      },
    };
  }
}
