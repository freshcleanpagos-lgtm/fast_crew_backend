import { Inject, Injectable } from '@nestjs/common';
import { AUTH_REFERRAL_READER } from '../../auth.tokens';
import type { ReferralReaderPort } from '../ports/referral-reader.port';
import type { ReferralListResult } from '../../domain/referral.type';

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export interface ListMyReferralsCommand {
  ownerUserId: string;
  limit?: number;
  offset?: number;
}

@Injectable()
export class ListMyReferralsUseCase {
  constructor(
    @Inject(AUTH_REFERRAL_READER)
    private readonly referralReader: ReferralReaderPort,
  ) {}

  async execute(command: ListMyReferralsCommand): Promise<ReferralListResult> {
    const limit = this.normalizeLimit(command.limit);
    const offset = this.normalizeOffset(command.offset);

    return this.referralReader.listByOwner({
      ownerUserId: command.ownerUserId,
      limit,
      offset,
    });
  }

  private normalizeLimit(limit?: number): number {
    if (!Number.isFinite(limit)) {
      return DEFAULT_LIMIT;
    }
    const parsed = Math.floor(limit as number);
    if (parsed <= 0) {
      return DEFAULT_LIMIT;
    }
    return Math.min(parsed, MAX_LIMIT);
  }

  private normalizeOffset(offset?: number): number {
    if (!Number.isFinite(offset)) {
      return 0;
    }
    const parsed = Math.floor(offset as number);
    return parsed < 0 ? 0 : parsed;
  }
}
