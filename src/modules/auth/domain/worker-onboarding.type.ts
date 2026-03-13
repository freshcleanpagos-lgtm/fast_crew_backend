import type { WorkerOnboardingStatus } from './auth-user.type';

export type WorkerCountry = 'BO' | 'CO' | 'US';

export type WorkerDocumentType =
  | 'ID_FRONT'
  | 'ID_BACK'
  | 'LIABILITY_DOCUMENT'
  | 'ARL_OR_SOCIAL_SECURITY';

export const REQUIRED_WORKER_DOCUMENT_TYPES: WorkerDocumentType[] = [
  'ID_FRONT',
  'ID_BACK',
  'LIABILITY_DOCUMENT',
  'ARL_OR_SOCIAL_SECURITY',
];

export interface WorkerOnboardingProfile {
  id: string;
  userId: string;
  country: WorkerCountry | null;
  workerType: string | null;
  serviceCategory: string | null;
  idNumber: string | null;
  addressText: string | null;
  latitude: number | null;
  longitude: number | null;
  description: string | null;
  experienceYears: number | null;
  specialties: string[];
  isCompany: boolean | null;
  hasCompletedRequiredDocuments: boolean;
  onboardingStatus: WorkerOnboardingStatus;
}

export interface WorkerOnboardingProgress {
  profile: WorkerOnboardingProfile;
  requiredDocuments: WorkerDocumentType[];
  uploadedDocumentTypes: WorkerDocumentType[];
  hasBankAccount: boolean;
  isLaborInfoComplete: boolean;
  nextStep: 'country' | 'labor_info' | 'documents' | 'submit_for_otp' | 'otp' | 'done';
}
