import { Inject, Injectable } from '@nestjs/common';
import { AUTH_USER_ADDRESS_REPOSITORY } from '../../auth.tokens';
import type { UserAddressListResult } from '../../domain/user-address.type';
import type { UserAddressRepositoryPort } from '../ports/user-address-repository.port';

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export interface ListMyAddressesCommand {
  userId: string;
  limit?: number;
  offset?: number;
}

@Injectable()
export class ListMyAddressesUseCase {
  constructor(
    @Inject(AUTH_USER_ADDRESS_REPOSITORY)
    private readonly userAddressRepository: UserAddressRepositoryPort,
  ) {}

  async execute(command: ListMyAddressesCommand): Promise<UserAddressListResult> {
    return this.userAddressRepository.listByUser({
      userId: command.userId,
      limit: this.normalizeLimit(command.limit),
      offset: this.normalizeOffset(command.offset),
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
