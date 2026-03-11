import { Inject, Injectable } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import {
  AUTH_PASSWORD_RESET_TOKEN_STORE,
  AUTH_SECRET_HASHER,
  AUTH_USER_AUTH_READER,
} from '../../auth.tokens';
import type { PasswordResetTokenStorePort } from '../ports/password-reset-token-store.port';
import type { SecretHasherPort } from '../ports/secret-hasher.port';
import type { UserAuthReaderPort } from '../ports/user-auth-reader.port';

const DEFAULT_EXPIRATION_SECONDS = 30 * 60;

export interface RequestPasswordResetCommand {
  email: string;
}

export interface RequestPasswordResetResult {
  message: string;
  requestId?: string;
  expiresInSeconds: number;
  resetToken?: string;
}

@Injectable()
export class RequestPasswordResetUseCase {
  constructor(
    @Inject(AUTH_USER_AUTH_READER)
    private readonly userAuthReader: UserAuthReaderPort,
    @Inject(AUTH_SECRET_HASHER)
    private readonly secretHasher: SecretHasherPort,
    @Inject(AUTH_PASSWORD_RESET_TOKEN_STORE)
    private readonly passwordResetTokenStore: PasswordResetTokenStorePort,
  ) {}

  async execute(command: RequestPasswordResetCommand): Promise<RequestPasswordResetResult> {
    const email = command.email.trim().toLowerCase();
    const expiresInSeconds = this.getExpirationSeconds();
    const user = await this.userAuthReader.findByEmail(email);

    if (!user) {
      return {
        message: 'If the account exists, a reset link was generated',
        expiresInSeconds,
      };
    }

    await this.passwordResetTokenStore.invalidateActiveTokensForUser(user.id);

    const resetToken = randomBytes(32).toString('hex');
    const tokenHash = this.secretHasher.hash(resetToken);
    const expiresAt = new Date(Date.now() + expiresInSeconds * 1000);
    const token = await this.passwordResetTokenStore.createToken({
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    const isProd = (process.env.NODE_ENV || 'development') === 'production';

    return {
      message: 'If the account exists, a reset link was generated',
      requestId: token.id,
      expiresInSeconds,
      resetToken: isProd ? undefined : resetToken,
    };
  }

  private getExpirationSeconds(): number {
    const raw = Number(process.env.PASSWORD_RESET_TOKEN_EXPIRATION_SECONDS);
    if (!Number.isFinite(raw) || raw <= 0) {
      return DEFAULT_EXPIRATION_SECONDS;
    }
    return Math.floor(raw);
  }
}
