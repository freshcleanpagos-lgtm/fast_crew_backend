import { Inject, Injectable } from '@nestjs/common';
import { WORKER_BADGES_READER } from '../../worker-badges.tokens';
import type {
  WorkerBadgeCatalogItem,
  WorkerBadgeRoleScope,
} from '../../domain/worker-badge.type';
import type { WorkerBadgesReaderPort } from '../ports/worker-badges-reader.port';

export interface ListWorkerBadgeCatalogCommand {
  roleScope?: WorkerBadgeRoleScope;
}

@Injectable()
export class ListWorkerBadgeCatalogUseCase {
  constructor(
    @Inject(WORKER_BADGES_READER)
    private readonly workerBadgesReader: WorkerBadgesReaderPort,
  ) {}

  async execute(command: ListWorkerBadgeCatalogCommand): Promise<WorkerBadgeCatalogItem[]> {
    return this.workerBadgesReader.listCatalog(command.roleScope);
  }
}
