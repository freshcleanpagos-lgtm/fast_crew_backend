import { ForbiddenException, Inject, Injectable } from '@nestjs/common';
import { WORKER_BADGES_READER } from '../../worker-badges.tokens';
import type { WorkerBadgeItem, WorkerBadgeStatus } from '../../domain/worker-badge.type';
import type { WorkerBadgesReaderPort } from '../ports/worker-badges-reader.port';

export interface ListMyWorkerBadgesCommand {
  userId: string;
  role: 'CUSTOMER' | 'WORKER' | 'ADMIN';
  status?: WorkerBadgeStatus;
}

@Injectable()
export class ListMyWorkerBadgesUseCase {
  constructor(
    @Inject(WORKER_BADGES_READER)
    private readonly workerBadgesReader: WorkerBadgesReaderPort,
  ) {}

  async execute(command: ListMyWorkerBadgesCommand): Promise<WorkerBadgeItem[]> {
    if (command.role !== 'WORKER') {
      throw new ForbiddenException('Only worker accounts can access worker badges');
    }

    return this.workerBadgesReader.listByUserId(command.userId, command.status);
  }
}
