import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/persistence/prisma/prisma.service';
import type {
  CreateUserAddressInput,
  ListUserAddressesInput,
  UserAddressRepositoryPort,
} from '../../application/ports/user-address-repository.port';
import type { UserAddress, UserAddressListResult } from '../../domain/user-address.type';

@Injectable()
export class PrismaUserAddressRepositoryAdapter implements UserAddressRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateUserAddressInput): Promise<UserAddress> {
    const created = await this.prisma.userAddress.create({
      data: {
        userId: input.userId,
        label: input.label,
        zone: input.zone,
        street: input.street,
        address: input.address,
        city: input.city,
        latitude: input.latitude,
        longitude: input.longitude,
      },
    });

    return created;
  }

  async listByUser(input: ListUserAddressesInput): Promise<UserAddressListResult> {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.userAddress.findMany({
        where: { userId: input.userId },
        orderBy: { createdAt: 'desc' },
        take: input.limit,
        skip: input.offset,
      }),
      this.prisma.userAddress.count({
        where: { userId: input.userId },
      }),
    ]);

    return {
      items,
      total,
    };
  }
}
