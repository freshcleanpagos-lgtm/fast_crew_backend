import { IsIn, IsString, Matches } from 'class-validator';
import type { WorkerDocumentType } from '../../../domain/worker-onboarding.type';

const WORKER_DOCUMENT_TYPES: WorkerDocumentType[] = [
  'ID_FRONT',
  'ID_BACK',
  'LIABILITY_DOCUMENT',
  'ARL_OR_SOCIAL_SECURITY',
];

export class CreateWorkerDocumentUploadUrlRequestDto {
  @IsIn(WORKER_DOCUMENT_TYPES)
  documentType!: WorkerDocumentType;

  @IsString()
  @Matches(/^[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]+$/i)
  mimeType!: string;
}
