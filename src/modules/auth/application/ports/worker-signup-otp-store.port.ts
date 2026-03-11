import type { WorkerSignupOtpChallenge } from '../../domain/worker-signup-otp.type';

export interface CreateWorkerSignupOtpInput {
  userId: string;
  codeHash: string;
  expiresAt: Date;
}

export interface WorkerSignupOtpStorePort {
  createChallenge(input: CreateWorkerSignupOtpInput): Promise<WorkerSignupOtpChallenge>;
  findById(challengeId: string): Promise<WorkerSignupOtpChallenge | null>;
  incrementAttempts(challengeId: string): Promise<void>;
  markConsumed(challengeId: string): Promise<void>;
}
