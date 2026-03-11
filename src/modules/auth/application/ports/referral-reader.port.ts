import type { ReferralListResult } from '../../domain/referral.type';

export interface ListReferralsInput {
  ownerUserId: string;
  limit: number;
  offset: number;
}

export interface ReferralReaderPort {
  listByOwner(input: ListReferralsInput): Promise<ReferralListResult>;
}
