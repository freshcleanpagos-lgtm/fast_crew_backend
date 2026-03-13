export interface CreditPackageCatalogItem {
  id: string;
  code: string;
  name: string;
  description: string | null;
  creditsAmount: number;
  isActive: boolean;
  sortOrder: number;
  price: {
    id: string;
    countryCode: string;
    currencyCode: string;
    amountMinor: number;
    isActive: boolean;
    effectiveFrom: Date;
    effectiveTo: Date | null;
  };
}

export interface CreditUsageRuleCatalogItem {
  id: string;
  serviceKey: string;
  displayName: string;
  description: string | null;
  creditsRequired: number;
  isActive: boolean;
}
