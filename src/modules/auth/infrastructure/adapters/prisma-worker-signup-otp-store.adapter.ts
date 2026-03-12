import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/persistence/prisma/prisma.service';
import type {
  CreateWorkerSignupOtpInput,
  WorkerSignupOtpStorePort,
} from '../../application/ports/worker-signup-otp-store.port';
import type { WorkerSignupOtpChallenge } from '../../domain/worker-signup-otp.type';

@Injectable()
export class PrismaWorkerSignupOtpStoreAdapter implements WorkerSignupOtpStorePort {
  constructor(private readonly prisma: PrismaService) {}

  async createChallenge(input: CreateWorkerSignupOtpInput): Promise<WorkerSignupOtpChallenge> {
    const created = await this.prisma.workerSignupOtp.create({
      data: {
        userId: input.userId,
        purpose: input.purpose,
        codeHash: input.codeHash,
        expiresAt: input.expiresAt,
      },
    });
    return this.toDomain(created);
  }

  async findLatestActiveByUserAndPurpose(
    userId: string,
    purpose: 'CUSTOMER_SIGNUP' | 'WORKER_SIGNUP',
  ): Promise<WorkerSignupOtpChallenge | null> {
    const found = await this.prisma.workerSignupOtp.findFirst({
      where: {
        userId,
        purpose,
        consumedAt: null,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    return found ? this.toDomain(found) : null;
  }

  async invalidateActiveByUserAndPurpose(
    userId: string,
    purpose: 'CUSTOMER_SIGNUP' | 'WORKER_SIGNUP',
  ): Promise<void> {
    await this.prisma.workerSignupOtp.updateMany({
      where: {
        userId,
        purpose,
        consumedAt: null,
      },
      data: {
        consumedAt: new Date(),
      },
    });
  }

  async incrementAttempts(challengeId: string): Promise<void> {
    await this.prisma.workerSignupOtp.update({
      where: { id: challengeId },
      data: {
        attempts: {
          increment: 1,
        },
      },
    });
  }

  async markConsumed(challengeId: string): Promise<void> {
    await this.prisma.workerSignupOtp.update({
      where: { id: challengeId },
      data: {
        consumedAt: new Date(),
      },
    });
  }

  private toDomain(record: {
    id: string;
    userId: string;
    purpose: 'CUSTOMER_SIGNUP' | 'WORKER_SIGNUP';
    codeHash: string;
    attempts: number;
    expiresAt: Date;
    consumedAt: Date | null;
  }): WorkerSignupOtpChallenge {
    return {
      id: record.id,
      userId: record.userId,
      purpose: record.purpose,
      codeHash: record.codeHash,
      attempts: record.attempts,
      expiresAt: record.expiresAt,
      consumedAt: record.consumedAt,
    };
  }
}
