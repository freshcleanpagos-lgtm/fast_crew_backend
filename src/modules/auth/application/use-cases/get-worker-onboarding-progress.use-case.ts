import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { AUTH_USER_AUTH_READER, AUTH_WORKER_ONBOARDING_REPOSITORY } from '../../auth.tokens';
import type { WorkerOnboardingRepositoryPort } from '../ports/worker-onboarding-repository.port';
import type { UserAuthReaderPort } from '../ports/user-auth-reader.port';
import type { WorkerOnboardingProgress } from '../../domain/worker-onboarding.type';

@Injectable()
export class GetWorkerOnboardingProgressUseCase {
  constructor(
    @Inject(AUTH_USER_AUTH_READER)
    private readonly userAuthReader: UserAuthReaderPort,
    @Inject(AUTH_WORKER_ONBOARDING_REPOSITORY)
    private readonly workerOnboardingRepository: WorkerOnboardingRepositoryPort,
  ) {}

  async execute(userId: string): Promise<WorkerOnboardingProgress> {
    const user = await this.userAuthReader.findById(userId);
    if (!user || user.role !== 'WORKER') {
      throw new UnauthorizedException('Worker account is required');
    }

    await this.workerOnboardingRepository.ensureProfileForUser(user.id);
    const progress = await this.workerOnboardingRepository.getProgress(user.id);
    if (!progress) {
      throw new UnauthorizedException('Worker profile not found');
    }

    return progress;
  }
}
