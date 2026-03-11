import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/persistence/prisma/prisma.service';
import { UserAuthWriterPort, CreateAuthUserInput } from '../../application/ports/user-auth-writer.port';
import { AuthUserRecord } from '../../domain/auth-user.type';

@Injectable()
export class PrismaUserAuthWriterAdapter implements UserAuthWriterPort {
  constructor(private readonly prisma: PrismaService) {}

  async createUser(input: CreateAuthUserInput): Promise<AuthUserRecord> {
    const user = await this.prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          email: input.email,
          username: input.username,
          referralCode: input.referralCode,
          referredByUserId: input.referredByUserId,
          passwordHash: input.passwordHash,
          role: input.role,
          isAccountVerified: input.role === 'CUSTOMER',
          firstName: input.firstName,
          lastName: input.lastName,
          phone: input.phone,
        },
        select: {
          id: true,
          email: true,
          username: true,
          referralCode: true,
          passwordHash: true,
          isAccountVerified: true,
          role: true,
        },
      });

      if (input.referredByUserId && input.referredCodeUsed) {
        await tx.referralUsage.create({
          data: {
            ownerUserId: input.referredByUserId,
            referredUserId: createdUser.id,
            referralCodeUsed: input.referredCodeUsed,
            status: 'APPLIED',
          },
        });
      }

      return createdUser;
    });

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      referralCode: user.referralCode,
      passwordHash: user.passwordHash,
      role: user.role,
      isAccountVerified: user.isAccountVerified,
    };
  }

  async updatePassword(userId: string, passwordHash: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
  }

  async markAccountVerified(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { isAccountVerified: true },
    });
  }
}
