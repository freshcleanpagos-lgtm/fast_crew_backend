import type { PasswordResetTokenRecord } from '../../domain/password-reset-token.type';

export interface CreatePasswordResetTokenInput {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}

export interface PasswordResetTokenStorePort {
  createToken(input: CreatePasswordResetTokenInput): Promise<PasswordResetTokenRecord>;
  findByTokenHash(tokenHash: string): Promise<PasswordResetTokenRecord | null>;
  consumeToken(tokenId: string): Promise<void>;
  invalidateActiveTokensForUser(userId: string): Promise<void>;
}
