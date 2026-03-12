import type { WorkerOnboardingStatus } from './auth-user.type';

export type WorkerCountry = 'CO' | 'US';

export type WorkerDocumentType =
  | 'ID_FRONT'
  | 'ID_BACK'
  | 'LIABILITY_DOCUMENT'
  | 'ARL_OR_SOCIAL_SECURITY';

export interface WorkerOnboardingProfile {
  id: string;
  userId: string;
  country: WorkerCountry | null;
  idNumber: string | null;
  addressText: string | null;
  latitude: number | null;
  longitude: number | null;
  description: string | null;
  isCompany: boolean | null;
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
