import type {
  WorkerCountry,
  WorkerDocumentType,
  WorkerOnboardingProfile,
  WorkerOnboardingProgress,
} from '../../domain/worker-onboarding.type';
import type { WorkerOnboardingStatus } from '../../domain/auth-user.type';

export interface SaveWorkerLaborInfoInput {
  userId: string;
  idNumber: string;
  addressText: string;
  latitude: number;
  longitude: number;
  description: string;
  isCompany: boolean;
}

export interface SaveWorkerBankInfoInput {
  userId: string;
  accountHolderName: string;
  accountHolderDocumentNumber: string;
  accountNumber: string;
  routingNumber: string;
}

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
  saveCountry(userId: string, country: WorkerCountry): Promise<WorkerOnboardingProfile>;
  saveLaborInfo(input: SaveWorkerLaborInfoInput): Promise<WorkerOnboardingProfile>;
  saveBankInfo(input: SaveWorkerBankInfoInput): Promise<void>;
  saveDocument(input: SaveWorkerDocumentInput): Promise<void>;
  getProgress(userId: string): Promise<WorkerOnboardingProgress | null>;
  setOnboardingStatus(userId: string, status: WorkerOnboardingStatus): Promise<void>;
}
