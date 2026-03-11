export interface ReferralListItem {
  referralUsageId: string;
  referredUserId: string;
  referredEmail: string;
  referredUsername: string;
  referredFirstName?: string;
  referredLastName?: string;
  status: 'APPLIED';
  cleanCoinsAwarded: number;
  usedAt: Date;
}

export interface ReferralListResult {
  items: ReferralListItem[];
  total: number;
  totalCleanCoinsEarned: number;
}
