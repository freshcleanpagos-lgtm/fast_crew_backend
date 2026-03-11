import { BadRequestException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import {
  AUTH_PASSWORD_HASHER,
  AUTH_PASSWORD_RESET_TOKEN_STORE,
  AUTH_SECRET_HASHER,
  AUTH_USER_AUTH_WRITER,
} from '../../auth.tokens';
import type { PasswordHasherPort } from '../ports/password-hasher.port';
import type { PasswordResetTokenStorePort } from '../ports/password-reset-token-store.port';
import type { SecretHasherPort } from '../ports/secret-hasher.port';
import type { UserAuthWriterPort } from '../ports/user-auth-writer.port';

export interface ResetPasswordCommand {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ResetPasswordResult {
  message: string;
}

@Injectable()
export class ResetPasswordUseCase {
  constructor(
    @Inject(AUTH_SECRET_HASHER)
    private readonly secretHasher: SecretHasherPort,
    @Inject(AUTH_PASSWORD_RESET_TOKEN_STORE)
    private readonly passwordResetTokenStore: PasswordResetTokenStorePort,
    @Inject(AUTH_PASSWORD_HASHER)
    private readonly passwordHasher: PasswordHasherPort,
    @Inject(AUTH_USER_AUTH_WRITER)
    private readonly userAuthWriter: UserAuthWriterPort,
  ) {}

  async execute(command: ResetPasswordCommand): Promise<ResetPasswordResult> {
    if (command.newPassword !== command.confirmPassword) {
      throw new BadRequestException('Password confirmation does not match');
    }

    const rawToken = command.token.trim();
    if (!rawToken) {
      throw new BadRequestException('Token is required');
    }

    const tokenHash = this.secretHasher.hash(rawToken);
    const tokenRecord = await this.passwordResetTokenStore.findByTokenHash(tokenHash);
    if (!tokenRecord) {
      throw new UnauthorizedException('Invalid or expired reset token');
    }

    if (tokenRecord.consumedAt) {
      throw new UnauthorizedException('Reset token already used');
    }

    if (tokenRecord.expiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException('Reset token has expired');
    }

    const newPasswordHash = await this.passwordHasher.hash(command.newPassword);
    await this.userAuthWriter.updatePassword(tokenRecord.userId, newPasswordHash);
    await this.passwordResetTokenStore.consumeToken(tokenRecord.id);
    await this.passwordResetTokenStore.invalidateActiveTokensForUser(tokenRecord.userId);

    return {
      message: 'Password updated successfully',
    };
  }
}
