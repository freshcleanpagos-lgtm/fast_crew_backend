import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/persistence/prisma/prisma.service';
import type { ListReferralsInput, ReferralReaderPort } from '../../application/ports/referral-reader.port';
import type { ReferralListResult } from '../../domain/referral.type';

@Injectable()
export class PrismaReferralReaderAdapter implements ReferralReaderPort {
  constructor(private readonly prisma: PrismaService) {}

  async listByOwner(input: ListReferralsInput): Promise<ReferralListResult> {
    const [rows, total, sum] = await this.prisma.$transaction([
      this.prisma.referralUsage.findMany({
        where: { ownerUserId: input.ownerUserId },
        orderBy: { usedAt: 'desc' },
        take: input.limit,
        skip: input.offset,
        select: {
          id: true,
          referredUserId: true,
          status: true,
          cleanCoinsAwarded: true,
          usedAt: true,
          referredUser: {
            select: {
              email: true,
              username: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      }),
      this.prisma.referralUsage.count({
        where: { ownerUserId: input.ownerUserId },
      }),
      this.prisma.referralUsage.aggregate({
        where: { ownerUserId: input.ownerUserId },
        _sum: { cleanCoinsAwarded: true },
      }),
    ]);

    return {
      items: rows.map((row) => ({
        referralUsageId: row.id,
        referredUserId: row.referredUserId,
        referredEmail: row.referredUser.email,
        referredUsername: row.referredUser.username,
        referredFirstName: row.referredUser.firstName ?? undefined,
        referredLastName: row.referredUser.lastName ?? undefined,
        status: row.status,
        cleanCoinsAwarded: row.cleanCoinsAwarded,
        usedAt: row.usedAt,
      })),
      total,
      totalCleanCoinsEarned: sum._sum.cleanCoinsAwarded ?? 0,
    };
  }
}
