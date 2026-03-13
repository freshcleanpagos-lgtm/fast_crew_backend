import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/persistence/prisma/prisma.service';
import { UserAuthReaderPort } from '../../application/ports/user-auth-reader.port';
import { AuthUserRecord } from '../../domain/auth-user.type';

@Injectable()
export class PrismaUserAuthReaderAdapter implements UserAuthReaderPort {
  constructor(private readonly prisma: PrismaService) {}

  async findById(userId: string): Promise<AuthUserRecord | null> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        referralCode: true,
        passwordHash: true,
        isAccountVerified: true,
        role: true,
        workerProfile: {
          select: {
            onboardingStatus: true,
            hasCompletedRequiredDocuments: true,
          },
        },
      },
    });

    if (!user) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      referralCode: user.referralCode,
      passwordHash: user.passwordHash,
      role: user.role,
      isAccountVerified: user.isAccountVerified,
      workerOnboardingStatus: user.workerProfile?.onboardingStatus,
      hasCompletedRequiredDocuments: user.workerProfile?.hasCompletedRequiredDocuments,
    };
  }

  async findByIdentifier(identifier: string): Promise<AuthUserRecord | null> {
    const normalized = identifier.trim().toLowerCase();

    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: normalized }, { username: normalized }],
      },
      select: {
        id: true,
        email: true,
        username: true,
        referralCode: true,
        passwordHash: true,
        isAccountVerified: true,
        role: true,
        workerProfile: {
          select: {
            onboardingStatus: true,
            hasCompletedRequiredDocuments: true,
          },
        },
      },
    });

    if (!user) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      referralCode: user.referralCode,
      passwordHash: user.passwordHash,
      role: user.role,
      isAccountVerified: user.isAccountVerified,
      workerOnboardingStatus: user.workerProfile?.onboardingStatus,
      hasCompletedRequiredDocuments: user.workerProfile?.hasCompletedRequiredDocuments,
    };
  }

  async findByEmail(email: string): Promise<AuthUserRecord | null> {
    const normalized = email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email: normalized },
      select: {
        id: true,
        email: true,
        username: true,
        referralCode: true,
        passwordHash: true,
        isAccountVerified: true,
        role: true,
        workerProfile: {
          select: {
            onboardingStatus: true,
            hasCompletedRequiredDocuments: true,
          },
        },
      },
    });

    if (!user) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      referralCode: user.referralCode,
      passwordHash: user.passwordHash,
      role: user.role,
      isAccountVerified: user.isAccountVerified,
      workerOnboardingStatus: user.workerProfile?.onboardingStatus,
      hasCompletedRequiredDocuments: user.workerProfile?.hasCompletedRequiredDocuments,
    };
  }

  async findByReferralCode(referralCode: string): Promise<AuthUserRecord | null> {
    const normalized = referralCode.trim().toUpperCase();
    const user = await this.prisma.user.findUnique({
      where: { referralCode: normalized },
      select: {
        id: true,
        email: true,
        username: true,
        referralCode: true,
        passwordHash: true,
        isAccountVerified: true,
        role: true,
        workerProfile: {
          select: {
            onboardingStatus: true,
            hasCompletedRequiredDocuments: true,
          },
        },
      },
    });

    if (!user) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      referralCode: user.referralCode,
      passwordHash: user.passwordHash,
      role: user.role,
      isAccountVerified: user.isAccountVerified,
      workerOnboardingStatus: user.workerProfile?.onboardingStatus,
      hasCompletedRequiredDocuments: user.workerProfile?.hasCompletedRequiredDocuments,
    };
  }
}
