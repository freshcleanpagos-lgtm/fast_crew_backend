import { AuthUserRecord, AuthUserRole } from '../../domain/auth-user.type';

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
}

export interface UserAuthWriterPort {
  createUser(input: CreateAuthUserInput): Promise<AuthUserRecord>;
  updatePassword(userId: string, passwordHash: string): Promise<void>;
  markAccountVerified(userId: string): Promise<void>;
}
