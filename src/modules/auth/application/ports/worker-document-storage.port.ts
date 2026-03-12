export interface CreateWorkerDocumentUploadInput {
  objectKey: string;
  mimeType: string;
}

export interface WorkerDocumentUploadTarget {
  uploadUrl: string;
  expiresInSeconds: number;
  objectKey: string;
}

export interface WorkerDocumentDownloadTarget {
  downloadUrl: string;
  expiresInSeconds: number;
  objectKey: string;
}

export interface WorkerDocumentStoragePort {
  createUploadTarget(input: CreateWorkerDocumentUploadInput): Promise<WorkerDocumentUploadTarget>;
  createDownloadTarget(objectKey: string): Promise<WorkerDocumentDownloadTarget>;
  getBucketName(): string;
}
