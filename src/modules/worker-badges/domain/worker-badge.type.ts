export type WorkerBadgeCategory =
  | 'ROLE'
  | 'ONBOARDING'
  | 'VERIFICATION'
  | 'PERFORMANCE'
  | 'RATING'
  | 'RESPONSIVENESS'
  | 'EXPERIENCE'
  | 'REPUTATION'
  | 'CUSTOM';

export type WorkerBadgeRoleScope =
  | 'ANY'
  | 'TRANSPORTISTA'
  | 'PROFESIONAL'
  | 'TECNICO'
  | 'EMPIRICO';

export type WorkerBadgeStatus = 'PENDING' | 'EARNED' | 'REVOKED';

export interface WorkerBadgeCatalogItem {
  id: string;
  code: string;
  label: string;
  description: string | null;
  category: WorkerBadgeCategory;
  roleScope: WorkerBadgeRoleScope;
  icon: string | null;
  color: string | null;
  isActive: boolean;
  sortOrder: number;
  requirements: Record<string, unknown> | null;
}

export interface WorkerBadgeItem {
  id: string;
  status: WorkerBadgeStatus;
  earnedAt: Date | null;
  revokedAt: Date | null;
  source: string | null;
  metadata: Record<string, unknown> | null;
  badge: WorkerBadgeCatalogItem;
}
