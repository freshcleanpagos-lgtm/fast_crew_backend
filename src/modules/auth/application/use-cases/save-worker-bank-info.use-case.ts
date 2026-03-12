import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { AUTH_USER_AUTH_READER, AUTH_WORKER_ONBOARDING_REPOSITORY } from '../../auth.tokens';
import type { WorkerOnboardingRepositoryPort } from '../ports/worker-onboarding-repository.port';
import type { UserAuthReaderPort } from '../ports/user-auth-reader.port';

export interface SaveWorkerBankInfoCommand {
  userId: string;
  accountHolderName: string;
  accountHolderDocumentNumber: string;
  accountNumber: string;
  routingNumber: string;
}

@Injectable()
export class SaveWorkerBankInfoUseCase {
  constructor(
    @Inject(AUTH_USER_AUTH_READER)
    private readonly userAuthReader: UserAuthReaderPort,
    @Inject(AUTH_WORKER_ONBOARDING_REPOSITORY)
    private readonly workerOnboardingRepository: WorkerOnboardingRepositoryPort,
  ) {}

  async execute(command: SaveWorkerBankInfoCommand): Promise<{ message: string }> {
    const user = await this.userAuthReader.findById(command.userId);
    if (!user || user.role !== 'WORKER') {
      throw new UnauthorizedException('Worker account is required');
    }

    await this.workerOnboardingRepository.ensureProfileForUser(user.id);
    await this.workerOnboardingRepository.saveBankInfo({
      userId: user.id,
      accountHolderName: command.accountHolderName,
      accountHolderDocumentNumber: command.accountHolderDocumentNumber,
      accountNumber: command.accountNumber,
      routingNumber: command.routingNumber,
    });

    return { message: 'Bank information saved' };
  }
}
