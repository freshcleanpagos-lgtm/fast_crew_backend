import type { AuthUserRole, WorkerOnboardingStatus } from './auth-user.type';
import type { WorkerCountry, WorkerDocumentType } from './worker-onboarding.type';

export interface UserProfileImageUploadTarget {
  uploadUrl: string;
  expiresInSeconds: number;
  objectKey: string;
  mimeType: string;
}

export interface UserProfileDocument {
  type: WorkerDocumentType;
  status: 'UPLOADED' | 'VERIFIED' | 'REJECTED';
  s3Key: string;
  mimeType: string;
  uploadedAt: Date;
}

export interface UserProfileBankSummary {
  accountHolderName: string;
  accountNumberLast4: string;
  routingNumberLast4: string;
  isPrimary: boolean;
  updatedAt: Date;
}

export interface WorkerProfileDetails {
  country: WorkerCountry | null;
  idNumber: string | null;
  addressText: string | null;
  latitude: number | null;
  longitude: number | null;
  description: string | null;
  isCompany: boolean | null;
  onboardingStatus: WorkerOnboardingStatus;
  submittedAt: Date | null;
  approvedAt: Date | null;
  documents: UserProfileDocument[];
  bankAccount: UserProfileBankSummary | null;
}

export interface UserProfilePayload {
  id: string;
  email: string;
  username: string;
  role: AuthUserRole;
  referralCode: string;
  isAccountVerified: boolean;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  profileImageKey: string | null;
  profileImageBucket: string | null;
  profileImageMimeType: string | null;
  profileImageUploadedAt: Date | null;
  profileImageUrl: string | null;
  profileImageUrlExpiresInSeconds: number | null;
  profileImageUpload: UserProfileImageUploadTarget | null;
  createdAt: Date;
  updatedAt: Date;
  workerProfile: WorkerProfileDetails | null;
}
