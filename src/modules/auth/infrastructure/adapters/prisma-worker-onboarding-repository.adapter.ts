import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/persistence/prisma/prisma.service';
import type { SaveWorkerDocumentInput, WorkerOnboardingRepositoryPort } from '../../application/ports/worker-onboarding-repository.port';
import type { WorkerOnboardingStatus } from '../../domain/auth-user.type';
import { REQUIRED_WORKER_DOCUMENT_TYPES } from '../../domain/worker-onboarding.type';

@Injectable()
export class PrismaWorkerOnboardingRepositoryAdapter implements WorkerOnboardingRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async ensureProfileForUser(userId: string): Promise<void> {
    await this.prisma.workerProfile.upsert({
      where: { userId },
      update: {},
      create: {
        userId,
        hasCompletedRequiredDocuments: false,
        onboardingStatus: 'PENDING_COUNTRY',
      },
    });
  }

  async saveDocument(input: SaveWorkerDocumentInput): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const profile = await tx.workerProfile.findUnique({
        where: { userId: input.userId },
        select: { id: true },
      });

      if (!profile) {
        throw new NotFoundException('Worker profile not found');
      }

      await tx.workerDocument.upsert({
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

      const uploadedDocuments = await tx.workerDocument.findMany({
        where: {
          workerProfileId: profile.id,
          type: { in: REQUIRED_WORKER_DOCUMENT_TYPES },
          status: { in: ['UPLOADED', 'VERIFIED'] },
        },
        select: { type: true },
      });

      const uploadedTypes = new Set(uploadedDocuments.map((document) => document.type));
      const hasCompletedRequiredDocuments = REQUIRED_WORKER_DOCUMENT_TYPES.every((type) =>
        uploadedTypes.has(type),
      );

      await tx.workerProfile.update({
        where: { id: profile.id },
        data: { hasCompletedRequiredDocuments },
      });
    });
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
}
