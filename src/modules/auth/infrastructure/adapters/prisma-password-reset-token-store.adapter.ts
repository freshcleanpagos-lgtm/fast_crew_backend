import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/persistence/prisma/prisma.service';
import type {
  CreatePasswordResetTokenInput,
  PasswordResetTokenStorePort,
} from '../../application/ports/password-reset-token-store.port';
import type { PasswordResetTokenRecord } from '../../domain/password-reset-token.type';

@Injectable()
export class PrismaPasswordResetTokenStoreAdapter implements PasswordResetTokenStorePort {
  constructor(private readonly prisma: PrismaService) {}

  async createToken(input: CreatePasswordResetTokenInput): Promise<PasswordResetTokenRecord> {
    const created = await this.prisma.passwordResetToken.create({
      data: {
        userId: input.userId,
        tokenHash: input.tokenHash,
        expiresAt: input.expiresAt,
      },
    });

    return this.toDomain(created);
  }

  async findByTokenHash(tokenHash: string): Promise<PasswordResetTokenRecord | null> {
    const found = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });

    return found ? this.toDomain(found) : null;
  }

  async consumeToken(tokenId: string): Promise<void> {
    await this.prisma.passwordResetToken.update({
      where: { id: tokenId },
      data: { consumedAt: new Date() },
    });
  }

  async invalidateActiveTokensForUser(userId: string): Promise<void> {
    await this.prisma.passwordResetToken.updateMany({
      where: {
        userId,
        consumedAt: null,
      },
      data: {
        consumedAt: new Date(),
      },
    });
  }

  private toDomain(record: {
    id: string;
    userId: string;
    tokenHash: string;
    expiresAt: Date;
    consumedAt: Date | null;
  }): PasswordResetTokenRecord {
    return {
      id: record.id,
      userId: record.userId,
      tokenHash: record.tokenHash,
      expiresAt: record.expiresAt,
      consumedAt: record.consumedAt,
    };
  }
}
