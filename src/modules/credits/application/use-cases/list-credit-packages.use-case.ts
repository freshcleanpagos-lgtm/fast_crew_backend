import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { CREDITS_CATALOG_READER } from '../../credits.tokens';
import type { CreditPackageCatalogItem } from '../../domain/credit-catalog.type';
import type { CreditsCatalogReaderPort } from '../ports/credits-catalog-reader.port';

export interface ListCreditPackagesCommand {
  countryCode?: string;
  currencyCode?: string;
}

@Injectable()
export class ListCreditPackagesUseCase {
  constructor(
    @Inject(CREDITS_CATALOG_READER)
    private readonly creditsCatalogReader: CreditsCatalogReaderPort,
  ) {}

  async execute(command: ListCreditPackagesCommand): Promise<CreditPackageCatalogItem[]> {
    const countryCode = command.countryCode?.trim().toUpperCase();
    const currencyCode = command.currencyCode?.trim().toUpperCase();

    if (!countryCode || !currencyCode) {
      throw new BadRequestException('countryCode and currencyCode are required');
    }

    return this.creditsCatalogReader.listPackages({
      countryCode,
      currencyCode,
    });
  }
}
