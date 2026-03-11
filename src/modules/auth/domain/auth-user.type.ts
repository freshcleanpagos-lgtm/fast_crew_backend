export type AuthUserRole = 'CUSTOMER' | 'WORKER' | 'ADMIN';
export type PublicAuthRole = Exclude<AuthUserRole, 'ADMIN'>;

export interface AuthUserRecord {
  id: string;
  email: string;
  username: string;
  referralCode: string;
  passwordHash: string;
  role: AuthUserRole;
  isAccountVerified: boolean;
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
  };
}

export interface WorkerOtpVerificationPending {
  verificationRequired: true;
  channel: 'otp';
  requestId: string;
  expiresInSeconds: number;
  otpCode?: string;
  user: {
    id: string;
    email: string;
    username: string;
    role: AuthUserRole;
    referralCode: string;
    isAccountVerified: boolean;
  };
}
