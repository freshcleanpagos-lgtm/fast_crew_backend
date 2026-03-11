import { BadRequestException, ConflictException, Inject, Injectable } from '@nestjs/common';
import {
  AUTH_PASSWORD_HASHER,
  AUTH_SECRET_HASHER,
  AUTH_TOKEN_ISSUER,
  AUTH_USER_AUTH_READER,
  AUTH_USER_AUTH_WRITER,
  AUTH_WORKER_SIGNUP_OTP_STORE,
} from '../../auth.tokens';
import type {
  AuthenticatedSession,
  PublicAuthRole,
  WorkerOtpVerificationPending,
} from '../../domain/auth-user.type';
import type { PasswordHasherPort } from '../ports/password-hasher.port';
import type { SecretHasherPort } from '../ports/secret-hasher.port';
import type { TokenIssuerPort } from '../ports/token-issuer.port';
import type { UserAuthReaderPort } from '../ports/user-auth-reader.port';
import type { UserAuthWriterPort } from '../ports/user-auth-writer.port';
import type { WorkerSignupOtpStorePort } from '../ports/worker-signup-otp-store.port';
import { randomBytes, randomInt } from 'node:crypto';

const WORKER_OTP_EXPIRATION_SECONDS = 10 * 60;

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
    @Inject(AUTH_SECRET_HASHER)
    private readonly secretHasher: SecretHasherPort,
    @Inject(AUTH_WORKER_SIGNUP_OTP_STORE)
    private readonly workerSignupOtpStore: WorkerSignupOtpStorePort,
    @Inject(AUTH_TOKEN_ISSUER)
    private readonly tokenIssuer: TokenIssuerPort,
  ) {}

  async execute(command: RegisterCommand): Promise<AuthenticatedSession | WorkerOtpVerificationPending> {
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
    });

    if (user.role === 'WORKER' && !user.isAccountVerified) {
      const otpCode = randomInt(0, 1_000_000).toString().padStart(6, '0');
      const codeHash = this.secretHasher.hash(otpCode);
      const expiresAt = new Date(Date.now() + WORKER_OTP_EXPIRATION_SECONDS * 1000);

      const challenge = await this.workerSignupOtpStore.createChallenge({
        userId: user.id,
        codeHash,
        expiresAt,
      });

      const isProd = (process.env.NODE_ENV || 'development') === 'production';
      return {
        verificationRequired: true,
        channel: 'otp',
        requestId: challenge.id,
        expiresInSeconds: WORKER_OTP_EXPIRATION_SECONDS,
        otpCode: isProd ? undefined : otpCode,
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          role: user.role,
          referralCode: user.referralCode,
          isAccountVerified: user.isAccountVerified,
        },
      };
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
        isAccountVerified: user.isAccountVerified,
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
