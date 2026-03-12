import { BadRequestException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import {
  AUTH_PROFILE_READER,
  AUTH_USER_AUTH_READER,
  AUTH_USER_AUTH_WRITER,
  AUTH_WORKER_DOCUMENT_STORAGE,
} from '../../auth.tokens';
import type { UserProfilePayload } from '../../domain/profile.type';
import type { UserAuthReaderPort } from '../ports/user-auth-reader.port';
import type { UserAuthWriterPort } from '../ports/user-auth-writer.port';
import type { WorkerCountry } from '../../domain/worker-onboarding.type';
import type { ProfileReaderPort } from '../ports/profile-reader.port';
import type { WorkerDocumentStoragePort } from '../ports/worker-document-storage.port';
import { randomUUID } from 'node:crypto';

const ALLOWED_PROFILE_IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

export interface UpdateMyProfileCommand {
  userId: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  profileImageMimeType?: string;
  workerCountry?: WorkerCountry;
  workerIdNumber?: string;
  workerAddressText?: string;
  workerLatitude?: number;
  workerLongitude?: number;
  workerDescription?: string;
  workerIsCompany?: boolean;
}

@Injectable()
export class UpdateMyProfileUseCase {
  constructor(
    @Inject(AUTH_USER_AUTH_READER)
    private readonly userAuthReader: UserAuthReaderPort,
    @Inject(AUTH_USER_AUTH_WRITER)
    private readonly userAuthWriter: UserAuthWriterPort,
    @Inject(AUTH_PROFILE_READER)
    private readonly profileReader: ProfileReaderPort,
    @Inject(AUTH_WORKER_DOCUMENT_STORAGE)
    private readonly documentStorage: WorkerDocumentStoragePort,
  ) {}

  async execute(command: UpdateMyProfileCommand): Promise<UserProfilePayload> {
    const user = await this.userAuthReader.findById(command.userId);
    if (!user) {
      throw new UnauthorizedException('User profile not found');
    }

    const workerPayloadProvided =
      command.workerCountry !== undefined ||
      command.workerIdNumber !== undefined ||
      command.workerAddressText !== undefined ||
      command.workerLatitude !== undefined ||
      command.workerLongitude !== undefined ||
      command.workerDescription !== undefined ||
      command.workerIsCompany !== undefined;

    if (workerPayloadProvided && user.role !== 'WORKER') {
      throw new BadRequestException('Worker fields are allowed only for worker accounts');
    }

    if (
      (command.workerLatitude !== undefined && command.workerLongitude === undefined) ||
      (command.workerLongitude !== undefined && command.workerLatitude === undefined)
    ) {
      throw new BadRequestException('Latitude and longitude must be sent together');
    }

    const profileImageMimeType = command.profileImageMimeType?.trim().toLowerCase();
    if (profileImageMimeType && !ALLOWED_PROFILE_IMAGE_MIME_TYPES.has(profileImageMimeType)) {
      throw new BadRequestException('Profile image MIME type is not supported');
    }

    const profileImageKey = profileImageMimeType
      ? `users/${user.username}/profile/${randomUUID()}`
      : undefined;
    const profileImageBucket = profileImageKey ? this.documentStorage.getBucketName() : undefined;
    const profileImageUploadTarget = profileImageKey
      ? await this.documentStorage.createUploadTarget({
          objectKey: profileImageKey,
          mimeType: profileImageMimeType!,
        })
      : undefined;

    await this.userAuthWriter.updateProfile({
      userId: user.id,
      firstName: this.normalizeNullable(command.firstName),
      lastName: this.normalizeNullable(command.lastName),
      phone: this.normalizeNullable(command.phone),
      profileImageKey,
      profileImageBucket,
      profileImageMimeType,
      profileImageUploadedAt: profileImageKey ? null : undefined,
      worker:
        user.role === 'WORKER' && workerPayloadProvided
          ? {
              country: command.workerCountry,
              idNumber: this.normalizeNullable(command.workerIdNumber),
              addressText: this.normalizeNullable(command.workerAddressText),
              latitude: command.workerLatitude,
              longitude: command.workerLongitude,
              description: this.normalizeNullable(command.workerDescription),
              isCompany: command.workerIsCompany,
            }
          : undefined,
    });

    const profile = await this.profileReader.getByUserId(user.id);
    if (!profile) {
      throw new UnauthorizedException('User profile not found');
    }

    if (profile.profileImageKey) {
      try {
        const target = await this.documentStorage.createDownloadTarget(profile.profileImageKey);
        profile.profileImageUrl = target.downloadUrl;
        profile.profileImageUrlExpiresInSeconds = target.expiresInSeconds;
      } catch {
        profile.profileImageUrl = null;
        profile.profileImageUrlExpiresInSeconds = null;
      }
    }

    profile.profileImageUpload = profileImageUploadTarget
      ? {
          uploadUrl: profileImageUploadTarget.uploadUrl,
          expiresInSeconds: profileImageUploadTarget.expiresInSeconds,
          objectKey: profileImageUploadTarget.objectKey,
          mimeType: profileImageMimeType!,
        }
      : null;

    return profile;
  }

  private normalizeNullable(value?: string): string | null | undefined {
    if (value === undefined) {
      return undefined;
    }

    const normalized = value.trim();
    return normalized.length > 0 ? normalized : null;
  }
}
