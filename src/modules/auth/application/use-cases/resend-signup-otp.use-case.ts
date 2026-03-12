import { Inject, Injectable } from '@nestjs/common';
import { randomInt } from 'node:crypto';
import {
  AUTH_EMAIL_SENDER,
  AUTH_SECRET_HASHER,
  AUTH_USER_AUTH_READER,
  AUTH_WORKER_SIGNUP_OTP_STORE,
} from '../../auth.tokens';
import type { EmailSenderPort } from '../ports/email-sender.port';
import type { SecretHasherPort } from '../ports/secret-hasher.port';
import type { UserAuthReaderPort } from '../ports/user-auth-reader.port';
import type { WorkerSignupOtpStorePort } from '../ports/worker-signup-otp-store.port';
import { buildOtpEmailTemplate } from '../../infrastructure/email/fastcrew-email-templates';

const SIGNUP_OTP_EXPIRATION_SECONDS = 10 * 60;

export interface ResendSignupOtpCommand {
  email: string;
}

export interface ResendSignupOtpResult {
  message: string;
  expiresInSeconds: number;
  otpCode?: string;
}

@Injectable()
export class ResendSignupOtpUseCase {
  constructor(
    @Inject(AUTH_USER_AUTH_READER)
    private readonly userAuthReader: UserAuthReaderPort,
    @Inject(AUTH_SECRET_HASHER)
    private readonly secretHasher: SecretHasherPort,
    @Inject(AUTH_EMAIL_SENDER)
    private readonly emailSender: EmailSenderPort,
    @Inject(AUTH_WORKER_SIGNUP_OTP_STORE)
    private readonly workerSignupOtpStore: WorkerSignupOtpStorePort,
  ) {}

  async execute(command: ResendSignupOtpCommand): Promise<ResendSignupOtpResult> {
    const email = command.email.trim().toLowerCase();
    const user = await this.userAuthReader.findByEmail(email);
    if (!user || user.isAccountVerified) {
      return {
        message: 'If the account is pending verification, a new OTP was sent',
        expiresInSeconds: SIGNUP_OTP_EXPIRATION_SECONDS,
      };
    }

    const purpose = user.role === 'WORKER' ? 'WORKER_SIGNUP' : 'CUSTOMER_SIGNUP';
    const otpCode = randomInt(0, 1_000_000).toString().padStart(6, '0');
    const codeHash = this.secretHasher.hash(otpCode);
    const expiresAt = new Date(Date.now() + SIGNUP_OTP_EXPIRATION_SECONDS * 1000);

    await this.workerSignupOtpStore.invalidateActiveByUserAndPurpose(user.id, purpose);
    await this.workerSignupOtpStore.createChallenge({
      userId: user.id,
      purpose,
      codeHash,
      expiresAt,
    });
    const otpEmail = buildOtpEmailTemplate({
      otpCode,
      expiresInMinutes: Math.floor(SIGNUP_OTP_EXPIRATION_SECONDS / 60),
      contextLabel: user.role === 'WORKER' ? 'Verificación worker' : 'Registro cliente',
    });
    await this.emailSender.send({
      to: user.email,
      subject: otpEmail.subject,
      text: otpEmail.text,
      html: otpEmail.html,
    });

    const isProd = (process.env.NODE_ENV || 'development') === 'production';
    return {
      message: 'If the account is pending verification, a new OTP was sent',
      expiresInSeconds: SIGNUP_OTP_EXPIRATION_SECONDS,
      otpCode: isProd ? undefined : otpCode,
    };
  }
}
