import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/persistence/prisma/prisma.service';
import { AUTH_FIELD_CIPHER } from '../../auth.tokens';
import type { FieldCipherPort } from '../../application/ports/field-cipher.port';
import type {
  RegisterWorkerInput,
  RegisterWorkerResult,
  WorkerRegistrationRepositoryPort,
} from '../../application/ports/worker-registration-repository.port';

@Injectable()
export class PrismaWorkerRegistrationRepositoryAdapter implements WorkerRegistrationRepositoryPort {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(AUTH_FIELD_CIPHER)
    private readonly fieldCipher: FieldCipherPort,
  ) {}

  async register(input: RegisterWorkerInput): Promise<RegisterWorkerResult> {
    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: input.email,
          username: input.username,
          referralCode: input.referralCode,
          referredByUserId: input.referredByUserId,
          passwordHash: input.passwordHash,
          role: 'WORKER',
          isAccountVerified: false,
          firstName: input.firstName,
          lastName: input.lastName,
          phone: input.phone,
          profileImageKey: input.profileImageKey,
          profileImageBucket: input.profileImageBucket,
          profileImageMimeType: input.profileImageMimeType,
          profileImageUploadedAt: input.profileImageKey ? null : undefined,
        },
        select: {
          id: true,
          email: true,
          username: true,
          referralCode: true,
          role: true,
          isAccountVerified: true,
        },
      });

      if (input.referredByUserId && input.referredCodeUsed) {
        await tx.referralUsage.create({
          data: {
            ownerUserId: input.referredByUserId,
            referredUserId: user.id,
            referralCodeUsed: input.referredCodeUsed,
            status: 'APPLIED',
          },
        });
      }

      const workerProfile = await tx.workerProfile.create({
        data: {
          userId: user.id,
          country: input.country,
          workerType: input.workerType,
          serviceCategory: input.serviceCategory,
          idNumber: input.idNumber,
          addressText: input.addressText,
          latitude: input.latitude,
          longitude: input.longitude,
          description: input.description,
          experienceYears: input.experienceYears,
          specialties: input.specialties,
          isCompany: input.isCompany,
          hasCompletedRequiredDocuments: input.hasCompletedRequiredDocuments,
          onboardingStatus: 'PENDING_OTP',
          submittedAt: new Date(),
        },
        select: {
          id: true,
          onboardingStatus: true,
          hasCompletedRequiredDocuments: true,
        },
      });

      await tx.workerBankAccount.create({
        data: {
          workerProfileId: workerProfile.id,
          bankName: input.bankName,
          accountType: input.accountType,
          accountHolderName: input.accountHolderName,
          accountHolderDocumentEncrypted: this.fieldCipher.encrypt(
            input.accountHolderDocumentNumber,
          ),
          accountNumberEncrypted: this.fieldCipher.encrypt(input.accountNumber),
          routingNumberEncrypted: this.fieldCipher.encrypt(input.routingNumber),
          accountNumberLast4: input.accountNumber.slice(-4),
          routingNumberLast4: input.routingNumber.slice(-4),
          isPrimary: true,
        },
      });

      if (input.documents.length > 0) {
        await tx.workerDocument.createMany({
          data: input.documents.map((document) => ({
            workerProfileId: workerProfile.id,
            type: document.type,
            s3Key: document.objectKey,
            s3Bucket: input.documentBucket,
            mimeType: document.mimeType,
            status: 'UPLOADED',
          })),
        });
      }

      await tx.workerSignupOtp.create({
        data: {
          userId: user.id,
          purpose: input.otp.purpose,
          codeHash: input.otp.codeHash,
          expiresAt: input.otp.expiresAt,
        },
      });

      return {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          referralCode: user.referralCode,
          role: 'WORKER',
          isAccountVerified: false,
          hasCompletedRequiredDocuments: workerProfile.hasCompletedRequiredDocuments,
        },
        workerProfile: {
          id: workerProfile.id,
          onboardingStatus: 'PENDING_OTP',
          hasCompletedRequiredDocuments: workerProfile.hasCompletedRequiredDocuments,
        },
      };
    });
  }
}
