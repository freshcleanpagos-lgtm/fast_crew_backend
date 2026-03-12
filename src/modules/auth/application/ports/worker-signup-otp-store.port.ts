import type { WorkerSignupOtpChallenge } from '../../domain/worker-signup-otp.type';

export interface CreateWorkerSignupOtpInput {
  userId: string;
  purpose: 'CUSTOMER_SIGNUP' | 'WORKER_SIGNUP';
  codeHash: string;
  expiresAt: Date;
}

export interface WorkerSignupOtpStorePort {
  createChallenge(input: CreateWorkerSignupOtpInput): Promise<WorkerSignupOtpChallenge>;
  findLatestActiveByUserAndPurpose(
    userId: string,
    purpose: 'CUSTOMER_SIGNUP' | 'WORKER_SIGNUP',
  ): Promise<WorkerSignupOtpChallenge | null>;
  invalidateActiveByUserAndPurpose(
    userId: string,
    purpose: 'CUSTOMER_SIGNUP' | 'WORKER_SIGNUP',
  ): Promise<void>;
  incrementAttempts(challengeId: string): Promise<void>;
  markConsumed(challengeId: string): Promise<void>;
}
