import type {
  WorkerBadgeCatalogItem,
  WorkerBadgeItem,
  WorkerBadgeRoleScope,
  WorkerBadgeStatus,
} from '../../domain/worker-badge.type';

export interface WorkerBadgesReaderPort {
  listCatalog(roleScope?: WorkerBadgeRoleScope): Promise<WorkerBadgeCatalogItem[]>;
  listByUserId(userId: string, status?: WorkerBadgeStatus): Promise<WorkerBadgeItem[]>;
}
