import { Inject, Injectable } from '@nestjs/common';
import { CREDITS_CATALOG_READER } from '../../credits.tokens';
import type { CreditUsageRuleCatalogItem } from '../../domain/credit-catalog.type';
import type { CreditsCatalogReaderPort } from '../ports/credits-catalog-reader.port';

@Injectable()
export class ListCreditUsageRulesUseCase {
  constructor(
    @Inject(CREDITS_CATALOG_READER)
    private readonly creditsCatalogReader: CreditsCatalogReaderPort,
  ) {}

  async execute(): Promise<CreditUsageRuleCatalogItem[]> {
    return this.creditsCatalogReader.listUsageRules();
  }
}
