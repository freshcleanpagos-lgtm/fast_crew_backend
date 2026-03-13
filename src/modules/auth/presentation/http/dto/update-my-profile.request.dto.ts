import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

const WORKER_COUNTRIES = ['BO', 'CO', 'US'] as const;

export class UpdateMyProfileRequestDto {
  @IsOptional()
  @IsString()
  @MaxLength(50)
  firstName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  lastName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(24)
  phone?: string;

  @IsOptional()
  @IsString()
  @Matches(/^image\/(jpeg|jpg|png|webp)$/i)
  profileImageMimeType?: string;

  @IsOptional()
  @IsIn(WORKER_COUNTRIES)
  workerCountry?: (typeof WORKER_COUNTRIES)[number];

  @IsOptional()
  @IsString()
  @MaxLength(30)
  workerIdNumber?: string;

  @IsOptional()
  @IsString()
  @MaxLength(180)
  workerAddressText?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 8 })
  @Min(-90)
  @Max(90)
  workerLatitude?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 8 })
  @Min(-180)
  @Max(180)
  workerLongitude?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  workerDescription?: string;

  @IsOptional()
  @IsBoolean()
  workerIsCompany?: boolean;
}
