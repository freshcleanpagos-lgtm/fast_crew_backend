import type { UserProfilePayload } from '../../domain/profile.type';

export interface ProfileReaderPort {
  getByUserId(userId: string): Promise<UserProfilePayload | null>;
}
