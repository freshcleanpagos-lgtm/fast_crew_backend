import { Injectable } from '@nestjs/common';
import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type {
  WorkerDocumentDownloadTarget,
  CreateWorkerDocumentUploadInput,
  WorkerDocumentStoragePort,
  WorkerDocumentUploadTarget,
} from '../../application/ports/worker-document-storage.port';

@Injectable()
export class S3WorkerDocumentStorageAdapter implements WorkerDocumentStoragePort {
  private readonly bucketName: string | null;
  private readonly client: S3Client | null;
  private readonly expiresInSeconds: number;

  constructor() {
    const region = process.env.AWS_REGION;
    const bucketName = process.env.AWS_S3_BUCKET_WORKER_DOCS;

    this.bucketName = bucketName || null;
    this.expiresInSeconds = Number(process.env.AWS_S3_PRESIGN_EXPIRES_SECONDS || 900);
    this.client =
      region && bucketName
        ? new S3Client({
            region,
            credentials:
              process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
                ? {
                    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
                    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
                  }
                : undefined,
          })
        : null;
  }

  async createUploadTarget(
    input: CreateWorkerDocumentUploadInput,
  ): Promise<WorkerDocumentUploadTarget> {
    if (!this.client || !this.bucketName) {
      throw new Error('AWS worker document storage is not configured');
    }

    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: input.objectKey,
      ContentType: input.mimeType,
    });

    const uploadUrl = await getSignedUrl(this.client, command, {
      expiresIn: this.expiresInSeconds,
    });

    return {
      uploadUrl,
      expiresInSeconds: this.expiresInSeconds,
      objectKey: input.objectKey,
    };
  }

  async createDownloadTarget(objectKey: string): Promise<WorkerDocumentDownloadTarget> {
    if (!this.client || !this.bucketName) {
      throw new Error('AWS worker document storage is not configured');
    }

    const command = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: objectKey,
    });

    const downloadUrl = await getSignedUrl(this.client, command, {
      expiresIn: this.expiresInSeconds,
    });

    return {
      downloadUrl,
      expiresInSeconds: this.expiresInSeconds,
      objectKey,
    };
  }

  getBucketName(): string {
    if (!this.bucketName) {
      throw new Error('AWS worker document storage is not configured');
    }
    return this.bucketName;
  }
}
