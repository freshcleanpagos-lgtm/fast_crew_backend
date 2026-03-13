import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/persistence/prisma/prisma.service';
import type { WorkerBadgesReaderPort } from '../../application/ports/worker-badges-reader.port';
import type {
  WorkerBadgeCatalogItem,
  WorkerBadgeItem,
  WorkerBadgeRoleScope,
  WorkerBadgeStatus,
} from '../../domain/worker-badge.type';

@Injectable()
export class PrismaWorkerBadgesReaderAdapter implements WorkerBadgesReaderPort {
  constructor(private readonly prisma: PrismaService) {}

  async listCatalog(roleScope?: WorkerBadgeRoleScope): Promise<WorkerBadgeCatalogItem[]> {
    const items = await this.prisma.badgeCatalog.findMany({
      where: {
        isActive: true,
        ...(roleScope
          ? {
              OR: [{ roleScope: 'ANY' }, { roleScope }],
            }
          : {}),
      },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });

    return items.map((item) => ({
      id: item.id,
      code: item.code,
      label: item.label,
      description: item.description,
      category: item.category,
      roleScope: item.roleScope,
      icon: item.icon,
      color: item.color,
      isActive: item.isActive,
      sortOrder: item.sortOrder,
      requirements:
        item.requirements && typeof item.requirements === 'object' && !Array.isArray(item.requirements)
          ? (item.requirements as Record<string, unknown>)
          : null,
    }));
  }

  async listByUserId(userId: string, status?: WorkerBadgeStatus): Promise<WorkerBadgeItem[]> {
    const items = await this.prisma.workerBadge.findMany({
      where: {
        workerProfile: {
          userId,
        },
        ...(status ? { status } : {}),
      },
      include: {
        badge: true,
      },
      orderBy: [{ badge: { sortOrder: 'asc' } }, { earnedAt: 'desc' }, { createdAt: 'asc' }],
    });

    return items.map((item) => ({
      id: item.id,
      status: item.status,
      earnedAt: item.earnedAt,
      revokedAt: item.revokedAt,
      source: item.source,
      metadata:
        item.metadata && typeof item.metadata === 'object' && !Array.isArray(item.metadata)
          ? (item.metadata as Record<string, unknown>)
          : null,
      badge: {
        id: item.badge.id,
        code: item.badge.code,
        label: item.badge.label,
        description: item.badge.description,
        category: item.badge.category,
        roleScope: item.badge.roleScope,
        icon: item.badge.icon,
        color: item.badge.color,
        isActive: item.badge.isActive,
        sortOrder: item.badge.sortOrder,
        requirements:
          item.badge.requirements &&
          typeof item.badge.requirements === 'object' &&
          !Array.isArray(item.badge.requirements)
            ? (item.badge.requirements as Record<string, unknown>)
            : null,
      },
    }));
  }
}
