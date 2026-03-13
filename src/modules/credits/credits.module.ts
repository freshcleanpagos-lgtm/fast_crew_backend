import { Module } from '@nestjs/common';
import { ListCreditPackagesUseCase } from './application/use-cases/list-credit-packages.use-case';
import { ListCreditUsageRulesUseCase } from './application/use-cases/list-credit-usage-rules.use-case';
import { PrismaCreditsCatalogReaderAdapter } from './infrastructure/adapters/prisma-credits-catalog-reader.adapter';
import { CreditsController } from './presentation/http/credits.controller';
import { CREDITS_CATALOG_READER } from './credits.tokens';

@Module({
  controllers: [CreditsController],
  providers: [
    ListCreditPackagesUseCase,
    ListCreditUsageRulesUseCase,
    {
      provide: CREDITS_CATALOG_READER,
      useClass: PrismaCreditsCatalogReaderAdapter,
    },
  ],
})
export class CreditsModule {}
