import { IsIn, IsOptional } from 'class-validator';
import type { WorkerBadgeRoleScope } from '../../../domain/worker-badge.type';

const ROLE_SCOPES: WorkerBadgeRoleScope[] = [
  'ANY',
  'TRANSPORTISTA',
  'PROFESIONAL',
  'TECNICO',
  'EMPIRICO',
];

export class ListWorkerBadgeCatalogQueryDto {
  @IsOptional()
  @IsIn(ROLE_SCOPES)
  roleScope?: WorkerBadgeRoleScope;
}
