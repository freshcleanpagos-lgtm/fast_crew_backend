export type AuthUserRole = 'CUSTOMER' | 'WORKER' | 'ADMIN';
export type PublicAuthRole = Exclude<AuthUserRole, 'ADMIN'>;
export type WorkerOnboardingStatus =
  | 'PENDING_COUNTRY'
  | 'PENDING_PROFILE'
  | 'PENDING_DOCUMENTS'
  | 'PENDING_OTP'
  | 'APPROVED';

export interface AuthUserRecord {
  id: string;
  email: string;
  username: string;
  referralCode: string;
  passwordHash: string;
  role: AuthUserRole;
  isAccountVerified: boolean;
  workerOnboardingStatus?: WorkerOnboardingStatus;
  hasCompletedRequiredDocuments?: boolean;
}

export interface AuthenticatedSession {
  accessToken: string;
  tokenType: 'Bearer';
  expiresInSeconds: number;
  user: {
    id: string;
    email: string;
    username: string;
    role: AuthUserRole;
    referralCode: string;
    isAccountVerified: boolean;
    workerOnboardingStatus?: WorkerOnboardingStatus;
    hasCompletedRequiredDocuments?: boolean;
  };
}

export interface ProfileImageUploadTarget {
  uploadUrl: string;
  expiresInSeconds: number;
  objectKey: string;
  mimeType: string;
}

export interface WorkerOtpVerificationPending {
  verificationRequired: true;
  channel: 'otp';
  expiresInSeconds: number;
  otpCode?: string;
  profileImageUpload?: ProfileImageUploadTarget;
  user: {
    id: string;
    email: string;
    username: string;
    role: AuthUserRole;
    referralCode: string;
    isAccountVerified: boolean;
    workerOnboardingStatus?: WorkerOnboardingStatus;
    hasCompletedRequiredDocuments?: boolean;
  };
}

export interface WorkerOnboardingPending {
  onboardingRequired: true;
  nextStep: 'country' | 'labor_info' | 'documents' | 'submit_for_otp';
  profileImageUpload?: ProfileImageUploadTarget;
  user: {
    id: string;
    email: string;
    username: string;
    role: AuthUserRole;
    referralCode: string;
    isAccountVerified: boolean;
    workerOnboardingStatus: WorkerOnboardingStatus;
    hasCompletedRequiredDocuments?: boolean;
  };
}

export interface WorkerRegistrationPendingVerification {
  message: string;
  verificationRequired: true;
  channel: 'otp';
  expiresInSeconds: number;
  otpCode?: string;
  user: {
    id: string;
    email: string;
    username: string;
    role: 'WORKER';
    referralCode: string;
    isAccountVerified: false;
    hasCompletedRequiredDocuments: boolean;
  };
  workerProfile: {
    id: string;
    onboardingStatus: 'PENDING_OTP';
    hasCompletedRequiredDocuments: boolean;
  };
}
