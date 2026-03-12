import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { AUTH_PROFILE_READER, AUTH_WORKER_DOCUMENT_STORAGE } from '../../auth.tokens';
import type { ProfileReaderPort } from '../ports/profile-reader.port';
import type { UserProfilePayload } from '../../domain/profile.type';
import type { WorkerDocumentStoragePort } from '../ports/worker-document-storage.port';

@Injectable()
export class GetMyProfileUseCase {
  constructor(
    @Inject(AUTH_PROFILE_READER)
    private readonly profileReader: ProfileReaderPort,
    @Inject(AUTH_WORKER_DOCUMENT_STORAGE)
    private readonly documentStorage: WorkerDocumentStoragePort,
  ) {}

  async execute(userId: string): Promise<UserProfilePayload> {
    const profile = await this.profileReader.getByUserId(userId);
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

    return profile;
  }
}
