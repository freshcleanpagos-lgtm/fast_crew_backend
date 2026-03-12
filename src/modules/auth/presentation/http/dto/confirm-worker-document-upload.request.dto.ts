import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Matches, Max } from 'class-validator';
import type { WorkerDocumentType } from '../../../domain/worker-onboarding.type';

const WORKER_DOCUMENT_TYPES: WorkerDocumentType[] = [
  'ID_FRONT',
  'ID_BACK',
  'LIABILITY_DOCUMENT',
  'ARL_OR_SOCIAL_SECURITY',
];

export class ConfirmWorkerDocumentUploadRequestDto {
  @IsIn(WORKER_DOCUMENT_TYPES)
  documentType!: WorkerDocumentType;

  @IsString()
  @Matches(/^workers\/[a-z0-9-]+\/documents\/[A-Z_]+\/[a-z0-9-]+$/i)
  objectKey!: string;

  @IsString()
  @Matches(/^[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]+$/i)
  mimeType!: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Max(25_000_000)
  sizeBytes?: number;
}
