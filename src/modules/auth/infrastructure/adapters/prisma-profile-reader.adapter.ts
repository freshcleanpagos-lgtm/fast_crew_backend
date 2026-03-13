import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/persistence/prisma/prisma.service';
import type { ProfileReaderPort } from '../../application/ports/profile-reader.port';
import type { UserProfilePayload } from '../../domain/profile.type';

@Injectable()
export class PrismaProfileReaderAdapter implements ProfileReaderPort {
  constructor(private readonly prisma: PrismaService) {}

  async getByUserId(userId: string): Promise<UserProfilePayload | null> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        workerProfile: {
          include: {
            documents: {
              orderBy: { uploadedAt: 'desc' },
              select: {
                type: true,
                status: true,
                s3Key: true,
                mimeType: true,
                uploadedAt: true,
              },
            },
            bankAccounts: {
              where: { isPrimary: true },
              orderBy: { updatedAt: 'desc' },
              take: 1,
              select: {
                bankName: true,
                accountType: true,
                accountHolderName: true,
                accountNumberLast4: true,
                routingNumberLast4: true,
                isPrimary: true,
                updatedAt: true,
              },
            },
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
      role: user.role,
      referralCode: user.referralCode,
      isAccountVerified: user.isAccountVerified,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      profileImageKey: user.profileImageKey,
      profileImageBucket: user.profileImageBucket,
      profileImageMimeType: user.profileImageMimeType,
      profileImageUploadedAt: user.profileImageUploadedAt,
      profileImageUrl: null,
      profileImageUrlExpiresInSeconds: null,
      profileImageUpload: null,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      workerProfile: user.workerProfile
        ? {
            country: user.workerProfile.country,
            workerType: user.workerProfile.workerType,
            serviceCategory: user.workerProfile.serviceCategory,
            idNumber: user.workerProfile.idNumber,
            addressText: user.workerProfile.addressText,
            latitude: user.workerProfile.latitude,
            longitude: user.workerProfile.longitude,
            description: user.workerProfile.description,
            experienceYears: user.workerProfile.experienceYears,
            specialties: Array.isArray(user.workerProfile.specialties)
              ? user.workerProfile.specialties.filter((item): item is string => typeof item === 'string')
              : [],
            isCompany: user.workerProfile.isCompany,
            hasCompletedRequiredDocuments: user.workerProfile.hasCompletedRequiredDocuments,
            onboardingStatus: user.workerProfile.onboardingStatus,
            submittedAt: user.workerProfile.submittedAt,
            approvedAt: user.workerProfile.approvedAt,
            documents: user.workerProfile.documents.map((doc) => ({
              type: doc.type,
              status: doc.status,
              s3Key: doc.s3Key,
              mimeType: doc.mimeType,
              uploadedAt: doc.uploadedAt,
            })),
            bankAccount: user.workerProfile.bankAccounts[0]
              ? {
                  bankName: user.workerProfile.bankAccounts[0].bankName,
                  accountType: user.workerProfile.bankAccounts[0].accountType,
                  accountHolderName: user.workerProfile.bankAccounts[0].accountHolderName,
                  accountNumberLast4: user.workerProfile.bankAccounts[0].accountNumberLast4,
                  routingNumberLast4: user.workerProfile.bankAccounts[0].routingNumberLast4,
                  isPrimary: user.workerProfile.bankAccounts[0].isPrimary,
                  updatedAt: user.workerProfile.bankAccounts[0].updatedAt,
                }
              : null,
          }
        : null,
    };
  }
}
