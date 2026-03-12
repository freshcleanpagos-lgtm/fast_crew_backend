import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
  AUTH_USER_AUTH_READER,
  AUTH_WORKER_DOCUMENT_STORAGE,
  AUTH_WORKER_ONBOARDING_REPOSITORY,
} from '../../auth.tokens';
import type { UserAuthReaderPort } from '../ports/user-auth-reader.port';
import type { WorkerDocumentStoragePort } from '../ports/worker-document-storage.port';
import type { WorkerOnboardingRepositoryPort } from '../ports/worker-onboarding-repository.port';
import type { WorkerDocumentType } from '../../domain/worker-onboarding.type';

export interface CreateWorkerDocumentUploadUrlCommand {
  userId: string;
  documentType: WorkerDocumentType;
  mimeType: string;
}

export interface CreateWorkerDocumentUploadUrlResult {
  uploadUrl: string;
  expiresInSeconds: number;
  objectKey: string;
  documentType: WorkerDocumentType;
}

@Injectable()
export class CreateWorkerDocumentUploadUrlUseCase {
  constructor(
    @Inject(AUTH_USER_AUTH_READER)
    private readonly userAuthReader: UserAuthReaderPort,
    @Inject(AUTH_WORKER_ONBOARDING_REPOSITORY)
    private readonly workerOnboardingRepository: WorkerOnboardingRepositoryPort,
    @Inject(AUTH_WORKER_DOCUMENT_STORAGE)
    private readonly workerDocumentStorage: WorkerDocumentStoragePort,
  ) {}

  async execute(
    command: CreateWorkerDocumentUploadUrlCommand,
  ): Promise<CreateWorkerDocumentUploadUrlResult> {
    const user = await this.userAuthReader.findById(command.userId);
    if (!user || user.role !== 'WORKER') {
      throw new UnauthorizedException('Worker account is required');
    }

    await this.workerOnboardingRepository.ensureProfileForUser(user.id);
    const objectKey = `workers/${user.id}/documents/${command.documentType}/${randomUUID()}`;
    const target = await this.workerDocumentStorage.createUploadTarget({
      objectKey,
      mimeType: command.mimeType,
    });

    return {
      uploadUrl: target.uploadUrl,
      expiresInSeconds: target.expiresInSeconds,
      objectKey: target.objectKey,
      documentType: command.documentType,
    };
  }
}
