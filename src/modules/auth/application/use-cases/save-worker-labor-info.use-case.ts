import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { AUTH_USER_AUTH_READER, AUTH_WORKER_ONBOARDING_REPOSITORY } from '../../auth.tokens';
import type { WorkerOnboardingRepositoryPort } from '../ports/worker-onboarding-repository.port';
import type { UserAuthReaderPort } from '../ports/user-auth-reader.port';
import type { WorkerOnboardingProfile } from '../../domain/worker-onboarding.type';

export interface SaveWorkerLaborInfoCommand {
  userId: string;
  idNumber: string;
  addressText: string;
  latitude: number;
  longitude: number;
  description: string;
  isCompany: boolean;
}

@Injectable()
export class SaveWorkerLaborInfoUseCase {
  constructor(
    @Inject(AUTH_USER_AUTH_READER)
    private readonly userAuthReader: UserAuthReaderPort,
    @Inject(AUTH_WORKER_ONBOARDING_REPOSITORY)
    private readonly workerOnboardingRepository: WorkerOnboardingRepositoryPort,
  ) {}

  async execute(command: SaveWorkerLaborInfoCommand): Promise<WorkerOnboardingProfile> {
    const user = await this.userAuthReader.findById(command.userId);
    if (!user || user.role !== 'WORKER') {
      throw new UnauthorizedException('Worker account is required');
    }

    await this.workerOnboardingRepository.ensureProfileForUser(user.id);
    return this.workerOnboardingRepository.saveLaborInfo({
      userId: user.id,
      idNumber: command.idNumber,
      addressText: command.addressText,
      latitude: command.latitude,
      longitude: command.longitude,
      description: command.description,
      isCompany: command.isCompany,
    });
  }
}
