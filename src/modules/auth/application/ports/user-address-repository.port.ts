import type { UserAddress, UserAddressListResult } from '../../domain/user-address.type';

export interface CreateUserAddressInput {
  userId: string;
  label: string;
  zone?: string;
  street?: string;
  address?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
}

export interface ListUserAddressesInput {
  userId: string;
  limit: number;
  offset: number;
}

export interface UserAddressRepositoryPort {
  create(input: CreateUserAddressInput): Promise<UserAddress>;
  listByUser(input: ListUserAddressesInput): Promise<UserAddressListResult>;
}
