import type {
  CreditPackageCatalogItem,
  CreditUsageRuleCatalogItem,
} from '../../domain/credit-catalog.type';

export interface ListCreditPackagesInput {
  countryCode: string;
  currencyCode: string;
}

export interface CreditsCatalogReaderPort {
  listPackages(input: ListCreditPackagesInput): Promise<CreditPackageCatalogItem[]>;
  listUsageRules(): Promise<CreditUsageRuleCatalogItem[]>;
}
