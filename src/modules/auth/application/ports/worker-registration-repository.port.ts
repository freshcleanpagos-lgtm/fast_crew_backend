import type { WorkerCountry } from '../../domain/worker-onboarding.type';

export interface RegisterWorkerDocumentInput {
  type: 'ID_FRONT' | 'ID_BACK' | 'LIABILITY_DOCUMENT' | 'ARL_OR_SOCIAL_SECURITY';
  objectKey: string;
  mimeType: string;
}

export interface RegisterWorkerInput {
  email: string;
  username: string;
  referralCode: string;
  referredByUserId?: string;
  referredCodeUsed?: string;
  passwordHash: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  profileImageKey?: string;
  profileImageBucket?: string;
  profileImageMimeType?: string;
  country: WorkerCountry;
  workerType: string;
  serviceCategory: string;
  description: string;
  addressText: string;
  latitude?: number;
  longitude?: number;
  idNumber: string;
  experienceYears: number;
  specialties: string[];
  isCompany: boolean;
  bankName?: string;
  accountType?: string;
  accountHolderName: string;
  accountHolderDocumentNumber: string;
  accountNumber: string;
  routingNumber: string;
  otp: {
    purpose: 'WORKER_SIGNUP';
    codeHash: string;
    expiresAt: Date;
  };
  documentBucket: string;
  documents: RegisterWorkerDocumentInput[];
  hasCompletedRequiredDocuments: boolean;
}

export interface RegisterWorkerResult {
  user: {
    id: string;
    email: string;
    username: string;
    referralCode: string;
    role: 'WORKER';
    isAccountVerified: false;
    hasCompletedRequiredDocuments: boolean;
  };
  workerProfile: {
    id: string;
    onboardingStatus: 'PENDING_OTP';
    hasCompletedRequiredDocuments: boolean;
  };
}

export interface WorkerRegistrationRepositoryPort {
  register(input: RegisterWorkerInput): Promise<RegisterWorkerResult>;
}
