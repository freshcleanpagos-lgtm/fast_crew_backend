import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/persistence/prisma/prisma.service';
import type { FieldCipherPort } from '../../application/ports/field-cipher.port';
import { AUTH_FIELD_CIPHER } from '../../auth.tokens';
import type {
  SaveWorkerBankInfoInput,
  SaveWorkerDocumentInput,
  SaveWorkerLaborInfoInput,
  WorkerOnboardingRepositoryPort,
} from '../../application/ports/worker-onboarding-repository.port';
import type { WorkerOnboardingStatus } from '../../domain/auth-user.type';
import type {
  WorkerCountry,
  WorkerDocumentType,
  WorkerOnboardingProfile,
  WorkerOnboardingProgress,
} from '../../domain/worker-onboarding.type';

const REQUIRED_DOCUMENT_TYPES: WorkerDocumentType[] = [
  'ID_FRONT',
  'ID_BACK',
  'LIABILITY_DOCUMENT',
  'ARL_OR_SOCIAL_SECURITY',
];

@Injectable()
export class PrismaWorkerOnboardingRepositoryAdapter implements WorkerOnboardingRepositoryPort {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(AUTH_FIELD_CIPHER)
    private readonly fieldCipher: FieldCipherPort,
  ) {}

  async ensureProfileForUser(userId: string): Promise<void> {
    await this.prisma.workerProfile.upsert({
      where: { userId },
      update: {},
      create: {
        userId,
        onboardingStatus: 'PENDING_COUNTRY',
      },
    });
  }

  async saveCountry(userId: string, country: WorkerCountry): Promise<WorkerOnboardingProfile> {
    const updated = await this.prisma.workerProfile.update({
      where: { userId },
      data: {
        country,
        onboardingStatus: 'PENDING_PROFILE',
      },
    });

    return this.toProfile(updated);
  }

  async saveLaborInfo(input: SaveWorkerLaborInfoInput): Promise<WorkerOnboardingProfile> {
    const updated = await this.prisma.workerProfile.update({
      where: { userId: input.userId },
      data: {
        idNumber: input.idNumber,
        addressText: input.addressText,
        latitude: input.latitude,
        longitude: input.longitude,
        description: input.description,
        isCompany: input.isCompany,
        onboardingStatus: 'PENDING_DOCUMENTS',
      },
    });

    return this.toProfile(updated);
  }

  async saveBankInfo(input: SaveWorkerBankInfoInput): Promise<void> {
    const profile = await this.prisma.workerProfile.findUnique({
      where: { userId: input.userId },
      select: { id: true },
    });

    if (!profile) {
      throw new NotFoundException('Worker profile not found');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.workerBankAccount.updateMany({
        where: {
          workerProfileId: profile.id,
          isPrimary: true,
        },
        data: {
          isPrimary: false,
        },
      });

      await tx.workerBankAccount.create({
        data: {
          workerProfileId: profile.id,
          accountHolderName: input.accountHolderName,
          accountHolderDocumentEncrypted: this.fieldCipher.encrypt(input.accountHolderDocumentNumber),
          accountNumberEncrypted: this.fieldCipher.encrypt(input.accountNumber),
          routingNumberEncrypted: this.fieldCipher.encrypt(input.routingNumber),
          accountNumberLast4: input.accountNumber.slice(-4),
          routingNumberLast4: input.routingNumber.slice(-4),
          isPrimary: true,
        },
      });
    });
  }

  async saveDocument(input: SaveWorkerDocumentInput): Promise<void> {
    const profile = await this.prisma.workerProfile.findUnique({
      where: { userId: input.userId },
      select: { id: true },
    });

    if (!profile) {
      throw new NotFoundException('Worker profile not found');
    }

    await this.prisma.workerDocument.upsert({
      where: {
        workerProfileId_type: {
          workerProfileId: profile.id,
          type: input.type,
        },
      },
      update: {
        s3Key: input.s3Key,
        s3Bucket: input.s3Bucket,
        mimeType: input.mimeType,
        sizeBytes: input.sizeBytes,
        status: 'UPLOADED',
        uploadedAt: new Date(),
      },
      create: {
        workerProfileId: profile.id,
        type: input.type,
        s3Key: input.s3Key,
        s3Bucket: input.s3Bucket,
        mimeType: input.mimeType,
        sizeBytes: input.sizeBytes,
        status: 'UPLOADED',
      },
    });
  }

  async getProgress(userId: string): Promise<WorkerOnboardingProgress | null> {
    const profile = await this.prisma.workerProfile.findUnique({
      where: { userId },
      include: {
        documents: {
          select: {
            type: true,
          },
        },
        bankAccounts: {
          where: { isPrimary: true },
          select: { id: true },
        },
      },
    });

    if (!profile) {
      return null;
    }

    const uploadedDocumentTypes = profile.documents.map((doc) => doc.type as WorkerDocumentType);
    const hasBankAccount = profile.bankAccounts.length > 0;
    const isLaborInfoComplete =
      !!profile.idNumber &&
      !!profile.addressText &&
      profile.latitude !== null &&
      profile.longitude !== null &&
      !!profile.description &&
      profile.isCompany !== null;

    return {
      profile: this.toProfile(profile),
      requiredDocuments: REQUIRED_DOCUMENT_TYPES,
      uploadedDocumentTypes,
      hasBankAccount,
      isLaborInfoComplete,
      nextStep: this.resolveNextStep({
        status: profile.onboardingStatus as WorkerOnboardingStatus,
        country: profile.country as WorkerCountry | null,
        isLaborInfoComplete,
        hasBankAccount,
        uploadedDocumentTypes,
      }),
    };
  }

  async setOnboardingStatus(userId: string, status: WorkerOnboardingStatus): Promise<void> {
    await this.prisma.workerProfile.update({
      where: { userId },
      data: {
        onboardingStatus: status,
        submittedAt: status === 'PENDING_OTP' ? new Date() : undefined,
        approvedAt: status === 'APPROVED' ? new Date() : undefined,
      },
    });
  }

  private toProfile(record: {
    id: string;
    userId: string;
    country: string | null;
    idNumber: string | null;
    addressText: string | null;
    latitude: number | null;
    longitude: number | null;
    description: string | null;
    isCompany: boolean | null;
    onboardingStatus: string;
  }): WorkerOnboardingProfile {
    return {
      id: record.id,
      userId: record.userId,
      country: (record.country as WorkerCountry | null) ?? null,
      idNumber: record.idNumber,
      addressText: record.addressText,
      latitude: record.latitude,
      longitude: record.longitude,
      description: record.description,
      isCompany: record.isCompany,
      onboardingStatus: record.onboardingStatus as WorkerOnboardingStatus,
    };
  }

  private resolveNextStep(input: {
    status: WorkerOnboardingStatus;
    country: WorkerCountry | null;
    isLaborInfoComplete: boolean;
    hasBankAccount: boolean;
    uploadedDocumentTypes: WorkerDocumentType[];
  }): WorkerOnboardingProgress['nextStep'] {
    if (input.status === 'APPROVED') {
      return 'done';
    }

    if (!input.country) {
      return 'country';
    }

    if (!input.isLaborInfoComplete || !input.hasBankAccount) {
      return 'labor_info';
    }

    const hasAllDocs = REQUIRED_DOCUMENT_TYPES.every((type) =>
      input.uploadedDocumentTypes.includes(type),
    );
    if (!hasAllDocs) {
      return 'documents';
    }

    if (input.status === 'PENDING_OTP') {
      return 'otp';
    }

    return 'submit_for_otp';
  }
}
