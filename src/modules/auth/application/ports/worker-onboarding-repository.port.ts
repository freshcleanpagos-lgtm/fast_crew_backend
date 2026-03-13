import type { WorkerDocumentType } from '../../domain/worker-onboarding.type';
import type { WorkerOnboardingStatus } from '../../domain/auth-user.type';

export interface SaveWorkerDocumentInput {
  userId: string;
  type: WorkerDocumentType;
  s3Key: string;
  s3Bucket: string;
  mimeType: string;
  sizeBytes?: number;
}

export interface WorkerOnboardingRepositoryPort {
  ensureProfileForUser(userId: string): Promise<void>;
  saveDocument(input: SaveWorkerDocumentInput): Promise<void>;
  setOnboardingStatus(userId: string, status: WorkerOnboardingStatus): Promise<void>;
}
