import { IsIn, IsOptional } from 'class-validator';
import type { WorkerBadgeStatus } from '../../../domain/worker-badge.type';

const BADGE_STATUSES: WorkerBadgeStatus[] = ['PENDING', 'EARNED', 'REVOKED'];

export class ListMyWorkerBadgesQueryDto {
  @IsOptional()
  @IsIn(BADGE_STATUSES)
  status?: WorkerBadgeStatus;
}
