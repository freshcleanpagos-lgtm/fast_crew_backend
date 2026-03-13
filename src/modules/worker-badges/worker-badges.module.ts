import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../../infrastructure/persistence/prisma/prisma.module';
import { ListMyWorkerBadgesUseCase } from './application/use-cases/list-my-worker-badges.use-case';
import { ListWorkerBadgeCatalogUseCase } from './application/use-cases/list-worker-badge-catalog.use-case';
import { PrismaWorkerBadgesReaderAdapter } from './infrastructure/adapters/prisma-worker-badges-reader.adapter';
import { WorkerBadgesController } from './presentation/http/worker-badges.controller';
import { WORKER_BADGES_READER } from './worker-badges.tokens';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [WorkerBadgesController],
  providers: [
    ListWorkerBadgeCatalogUseCase,
    ListMyWorkerBadgesUseCase,
    {
      provide: WORKER_BADGES_READER,
      useClass: PrismaWorkerBadgesReaderAdapter,
    },
  ],
})
export class WorkerBadgesModule {}
