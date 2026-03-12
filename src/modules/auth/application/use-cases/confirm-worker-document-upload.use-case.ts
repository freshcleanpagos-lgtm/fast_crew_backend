import { BadRequestException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import {
  AUTH_USER_AUTH_READER,
  AUTH_WORKER_DOCUMENT_STORAGE,
  AUTH_WORKER_ONBOARDING_REPOSITORY,
} from '../../auth.tokens';
import type { UserAuthReaderPort } from '../ports/user-auth-reader.port';
import type { WorkerDocumentStoragePort } from '../ports/worker-document-storage.port';
import type { WorkerOnboardingRepositoryPort } from '../ports/worker-onboarding-repository.port';
import type { WorkerDocumentType } from '../../domain/worker-onboarding.type';

export interface ConfirmWorkerDocumentUploadCommand {
  userId: string;
  documentType: WorkerDocumentType;
  objectKey: string;
  mimeType: string;
  sizeBytes?: number;
}

@Injectable()
export class ConfirmWorkerDocumentUploadUseCase {
  constructor(
    @Inject(AUTH_USER_AUTH_READER)
    private readonly userAuthReader: UserAuthReaderPort,
    @Inject(AUTH_WORKER_ONBOARDING_REPOSITORY)
    private readonly workerOnboardingRepository: WorkerOnboardingRepositoryPort,
    @Inject(AUTH_WORKER_DOCUMENT_STORAGE)
    private readonly workerDocumentStorage: WorkerDocumentStoragePort,
  ) {}

  async execute(command: ConfirmWorkerDocumentUploadCommand): Promise<{ message: string }> {
    const user = await this.userAuthReader.findById(command.userId);
    if (!user || user.role !== 'WORKER') {
      throw new UnauthorizedException('Worker account is required');
    }

    if (!command.objectKey.startsWith(`workers/${user.id}/documents/`)) {
      throw new BadRequestException('Invalid object key for current worker');
    }

    await this.workerOnboardingRepository.ensureProfileForUser(user.id);
    await this.workerOnboardingRepository.saveDocument({
      userId: user.id,
      type: command.documentType,
      s3Key: command.objectKey,
      s3Bucket: this.workerDocumentStorage.getBucketName(),
      mimeType: command.mimeType,
      sizeBytes: command.sizeBytes,
    });

    return { message: 'Document uploaded successfully' };
  }
}
