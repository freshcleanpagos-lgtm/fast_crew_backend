import { Module } from '@nestjs/common';
import { PrismaModule } from './infrastructure/persistence/prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { CreditsModule } from './modules/credits/credits.module';
import { WorkerBadgesModule } from './modules/worker-badges/worker-badges.module';

@Module({
  imports: [PrismaModule, AuthModule, CreditsModule, WorkerBadgesModule],
})
export class AppModule {}
