import { AuthUserRecord } from '../../domain/auth-user.type';

export interface UserAuthReaderPort {
  findById(userId: string): Promise<AuthUserRecord | null>;
  findByEmail(email: string): Promise<AuthUserRecord | null>;
  findByIdentifier(identifier: string): Promise<AuthUserRecord | null>;
  findByReferralCode(referralCode: string): Promise<AuthUserRecord | null>;
}
