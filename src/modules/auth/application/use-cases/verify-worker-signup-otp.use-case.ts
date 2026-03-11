import { BadRequestException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import {
  AUTH_SECRET_HASHER,
  AUTH_TOKEN_ISSUER,
  AUTH_USER_AUTH_READER,
  AUTH_USER_AUTH_WRITER,
  AUTH_WORKER_SIGNUP_OTP_STORE,
} from '../../auth.tokens';
import type { AuthenticatedSession } from '../../domain/auth-user.type';
import type { SecretHasherPort } from '../ports/secret-hasher.port';
import type { TokenIssuerPort } from '../ports/token-issuer.port';
import type { UserAuthReaderPort } from '../ports/user-auth-reader.port';
import type { UserAuthWriterPort } from '../ports/user-auth-writer.port';
import type { WorkerSignupOtpStorePort } from '../ports/worker-signup-otp-store.port';

const MAX_OTP_ATTEMPTS = 5;

export interface VerifyWorkerSignupOtpCommand {
  requestId: string;
  otpCode: string;
}

@Injectable()
export class VerifyWorkerSignupOtpUseCase {
  constructor(
    @Inject(AUTH_WORKER_SIGNUP_OTP_STORE)
    private readonly workerSignupOtpStore: WorkerSignupOtpStorePort,
    @Inject(AUTH_SECRET_HASHER)
    private readonly secretHasher: SecretHasherPort,
    @Inject(AUTH_USER_AUTH_READER)
    private readonly userAuthReader: UserAuthReaderPort,
    @Inject(AUTH_USER_AUTH_WRITER)
    private readonly userAuthWriter: UserAuthWriterPort,
    @Inject(AUTH_TOKEN_ISSUER)
    private readonly tokenIssuer: TokenIssuerPort,
  ) {}

  async execute(command: VerifyWorkerSignupOtpCommand): Promise<AuthenticatedSession> {
    const challenge = await this.workerSignupOtpStore.findById(command.requestId);
    if (!challenge) {
      throw new UnauthorizedException('Invalid OTP request');
    }

    if (challenge.consumedAt) {
      throw new UnauthorizedException('OTP request already consumed');
    }

    if (challenge.expiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException('OTP has expired');
    }

    if (challenge.attempts >= MAX_OTP_ATTEMPTS) {
      throw new UnauthorizedException('OTP attempts exceeded');
    }

    const otpCode = command.otpCode.trim();
    const validCode = this.secretHasher.matches(otpCode, challenge.codeHash);
    if (!validCode) {
      await this.workerSignupOtpStore.incrementAttempts(challenge.id);
      throw new BadRequestException('Invalid OTP code');
    }

    await this.userAuthWriter.markAccountVerified(challenge.userId);
    await this.workerSignupOtpStore.markConsumed(challenge.id);

    const user = await this.userAuthReader.findById(challenge.userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const accessToken = await this.tokenIssuer.issueAccessToken({
      sub: user.id,
      role: user.role,
    });

    return {
      accessToken: accessToken.token,
      tokenType: 'Bearer',
      expiresInSeconds: accessToken.expiresInSeconds,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        referralCode: user.referralCode,
        isAccountVerified: true,
      },
    };
  }
}
