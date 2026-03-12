import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { AUTH_USER_AUTH_READER, AUTH_WORKER_ONBOARDING_REPOSITORY } from '../../auth.tokens';
import type { WorkerOnboardingRepositoryPort } from '../ports/worker-onboarding-repository.port';
import type { UserAuthReaderPort } from '../ports/user-auth-reader.port';
import type { WorkerCountry, WorkerOnboardingProfile } from '../../domain/worker-onboarding.type';

export interface SaveWorkerCountryCommand {
  userId: string;
  country: WorkerCountry;
}

@Injectable()
export class SaveWorkerCountryUseCase {
  constructor(
    @Inject(AUTH_USER_AUTH_READER)
    private readonly userAuthReader: UserAuthReaderPort,
    @Inject(AUTH_WORKER_ONBOARDING_REPOSITORY)
    private readonly workerOnboardingRepository: WorkerOnboardingRepositoryPort,
  ) {}

  async execute(command: SaveWorkerCountryCommand): Promise<WorkerOnboardingProfile> {
    const user = await this.userAuthReader.findById(command.userId);
    if (!user || user.role !== 'WORKER') {
      throw new UnauthorizedException('Worker account is required');
    }

    await this.workerOnboardingRepository.ensureProfileForUser(user.id);
    return this.workerOnboardingRepository.saveCountry(user.id, command.country);
  }
}
