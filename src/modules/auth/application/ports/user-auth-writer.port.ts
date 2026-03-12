import { AuthUserRecord, AuthUserRole } from '../../domain/auth-user.type';
import type { WorkerCountry } from '../../domain/worker-onboarding.type';

export interface CreateAuthUserInput {
  email: string;
  username: string;
  referralCode: string;
  referredByUserId?: string;
  referredCodeUsed?: string;
  passwordHash: string;
  role: Exclude<AuthUserRole, 'ADMIN'>;
  firstName?: string;
  lastName?: string;
  phone?: string;
  profileImageKey?: string;
  profileImageBucket?: string;
  profileImageMimeType?: string;
}

export interface UserAuthWriterPort {
  createUser(input: CreateAuthUserInput): Promise<AuthUserRecord>;
  updatePassword(userId: string, passwordHash: string): Promise<void>;
  markAccountVerified(userId: string): Promise<void>;
  deleteById(userId: string): Promise<void>;
  updateProfile(input: {
    userId: string;
    firstName?: string | null;
    lastName?: string | null;
    phone?: string | null;
    profileImageKey?: string | null;
    profileImageBucket?: string | null;
    profileImageMimeType?: string | null;
    profileImageUploadedAt?: Date | null;
    worker?: {
      country?: WorkerCountry | null;
      idNumber?: string | null;
      addressText?: string | null;
      latitude?: number | null;
      longitude?: number | null;
      description?: string | null;
      isCompany?: boolean | null;
    };
  }): Promise<void>;
}
