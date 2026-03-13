import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/persistence/prisma/prisma.service';
import type {
  CreditsCatalogReaderPort,
  ListCreditPackagesInput,
} from '../../application/ports/credits-catalog-reader.port';
import type {
  CreditPackageCatalogItem,
  CreditUsageRuleCatalogItem,
} from '../../domain/credit-catalog.type';

@Injectable()
export class PrismaCreditsCatalogReaderAdapter implements CreditsCatalogReaderPort {
  constructor(private readonly prisma: PrismaService) {}

  async listPackages(input: ListCreditPackagesInput): Promise<CreditPackageCatalogItem[]> {
    const now = new Date();

    const rows = await this.prisma.creditPackage.findMany({
      where: {
        isActive: true,
        prices: {
          some: {
            countryCode: input.countryCode,
            currencyCode: input.currencyCode,
            isActive: true,
            effectiveFrom: { lte: now },
            OR: [{ effectiveTo: null }, { effectiveTo: { gt: now } }],
          },
        },
      },
      orderBy: [{ sortOrder: 'asc' }, { creditsAmount: 'asc' }],
      select: {
        id: true,
        code: true,
        name: true,
        description: true,
        creditsAmount: true,
        isActive: true,
        sortOrder: true,
        prices: {
          where: {
            countryCode: input.countryCode,
            currencyCode: input.currencyCode,
            isActive: true,
            effectiveFrom: { lte: now },
            OR: [{ effectiveTo: null }, { effectiveTo: { gt: now } }],
          },
          orderBy: [{ effectiveFrom: 'desc' }, { createdAt: 'desc' }],
          take: 1,
          select: {
            id: true,
            countryCode: true,
            currencyCode: true,
            amountMinor: true,
            isActive: true,
            effectiveFrom: true,
            effectiveTo: true,
          },
        },
      },
    });

    return rows
      .filter((row) => row.prices.length > 0)
      .map((row) => {
        const price = row.prices[0]!;

        return {
          id: row.id,
          code: row.code,
          name: row.name,
          description: row.description,
          creditsAmount: row.creditsAmount,
          isActive: row.isActive,
          sortOrder: row.sortOrder,
          price,
        };
      });
  }

  async listUsageRules(): Promise<CreditUsageRuleCatalogItem[]> {
    const rows = await this.prisma.creditUsageRule.findMany({
      where: { isActive: true },
      orderBy: [{ creditsRequired: 'asc' }, { displayName: 'asc' }],
      select: {
        id: true,
        serviceKey: true,
        displayName: true,
        description: true,
        creditsRequired: true,
        isActive: true,
      },
    });

    return rows;
  }
}
