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
          isAccountVerified: false,
          firstName: input.firstName,
          lastName: input.lastName,
          phone: input.phone,
          profileImageKey: input.profileImageKey,
          profileImageBucket: input.profileImageBucket,
          profileImageMimeType: input.profileImageMimeType,
          workerProfile:
            input.role === 'WORKER'
              ? {
                  create: {
                    onboardingStatus: 'PENDING_COUNTRY',
                  },
                }
              : undefined,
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
            },
          },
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
      workerOnboardingStatus: user.workerProfile?.onboardingStatus,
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

  async deleteById(userId: string): Promise<void> {
    await this.prisma.user.delete({
      where: { id: userId },
    });
  }

  async updateProfile(input: {
    userId: string;
    firstName?: string | null;
    lastName?: string | null;
    phone?: string | null;
    profileImageKey?: string | null;
    profileImageBucket?: string | null;
    profileImageMimeType?: string | null;
    profileImageUploadedAt?: Date | null;
    worker?: {
      country?: 'CO' | 'US' | null;
      idNumber?: string | null;
      addressText?: string | null;
      latitude?: number | null;
      longitude?: number | null;
      description?: string | null;
      isCompany?: boolean | null;
    };
  }): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: input.userId },
        data: {
          firstName: input.firstName,
          lastName: input.lastName,
          phone: input.phone,
          profileImageKey: input.profileImageKey,
          profileImageBucket: input.profileImageBucket,
          profileImageMimeType: input.profileImageMimeType,
          profileImageUploadedAt: input.profileImageUploadedAt,
        },
      });

      if (input.worker) {
        await tx.workerProfile.upsert({
          where: { userId: input.userId },
          create: {
            userId: input.userId,
            country: input.worker.country ?? undefined,
            idNumber: input.worker.idNumber,
            addressText: input.worker.addressText,
            latitude: input.worker.latitude,
            longitude: input.worker.longitude,
            description: input.worker.description,
            isCompany: input.worker.isCompany,
            onboardingStatus: 'PENDING_COUNTRY',
          },
          update: {
            country: input.worker.country,
            idNumber: input.worker.idNumber,
            addressText: input.worker.addressText,
            latitude: input.worker.latitude,
            longitude: input.worker.longitude,
            description: input.worker.description,
            isCompany: input.worker.isCompany,
          },
        });
      }
    });
  }
}
