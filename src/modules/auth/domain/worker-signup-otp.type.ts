export interface WorkerSignupOtpChallenge {
  id: string;
  userId: string;
  purpose: 'CUSTOMER_SIGNUP' | 'WORKER_SIGNUP';
  codeHash: string;
  attempts: number;
  expiresAt: Date;
  consumedAt: Date | null;
}
