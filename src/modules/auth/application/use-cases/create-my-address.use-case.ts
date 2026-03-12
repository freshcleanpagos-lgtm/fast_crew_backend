import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { AUTH_USER_ADDRESS_REPOSITORY } from '../../auth.tokens';
import type { UserAddress } from '../../domain/user-address.type';
import type { UserAddressRepositoryPort } from '../ports/user-address-repository.port';

export interface CreateMyAddressCommand {
  userId: string;
  label: string;
  zone?: string;
  street?: string;
  address?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
}

@Injectable()
export class CreateMyAddressUseCase {
  constructor(
    @Inject(AUTH_USER_ADDRESS_REPOSITORY)
    private readonly userAddressRepository: UserAddressRepositoryPort,
  ) {}

  async execute(command: CreateMyAddressCommand): Promise<UserAddress> {
    const label = command.label?.trim();
    const zone = command.zone?.trim();
    const street = command.street?.trim();
    const address = command.address?.trim();
    const city = command.city?.trim();

    if (!label) {
      throw new BadRequestException('Address label is required');
    }

    const hasGeo = command.latitude !== undefined || command.longitude !== undefined;
    if (!zone && !street && !address && !city && !hasGeo) {
      throw new BadRequestException('At least one address field is required');
    }

    return this.userAddressRepository.create({
      userId: command.userId,
      label,
      zone: zone || undefined,
      street: street || undefined,
      address: address || undefined,
      city: city || undefined,
      latitude: command.latitude,
      longitude: command.longitude,
    });
  }
}
