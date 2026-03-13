import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsDefined,
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

const WORKER_COUNTRIES = ['BO', 'CO', 'US'] as const;

export class RegisterWorkerProfileRequestDto {
  @IsString()
  @MinLength(3)
  @MaxLength(60)
  workerType!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(80)
  serviceCategory!: string;

  @IsString()
  @MinLength(10)
  @MaxLength(500)
  description!: string;

  @IsString()
  @MinLength(5)
  @MaxLength(180)
  address!: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 8 })
  @Min(-90)
  @Max(90)
  latitude?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 8 })
  @Min(-180)
  @Max(180)
  longitude?: number;
}

export class RegisterWorkerLaborInfoRequestDto {
  @IsString()
  @MinLength(4)
  @MaxLength(40)
  idNumber!: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(80)
  experienceYears!: number;

  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  specialties!: string[];
}

export class RegisterWorkerBankInfoRequestDto {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  bankName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  accountType?: string;

  @IsString()
  @MinLength(3)
  @MaxLength(100)
  accountHolder!: string;

  @IsString()
  @Matches(/^[0-9]{6,20}$/)
  accountNumber!: string;

  @IsOptional()
  @IsString()
  @Matches(/^[0-9]{0,20}$/)
  routingNumber?: string;
}

export class RegisterWorkerDocumentsRequestDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  profileImageKey?: string;

  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  idFrontKey?: string;

  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  idBackKey?: string;

  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  polizaKey?: string;

  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  arlKey?: string;
}

export class RegisterWorkerRequestDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(30)
  @Matches(/^[a-zA-Z0-9._-]+$/)
  username!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(64)
  password!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(64)
  confirmPassword!: string;

  @IsOptional()
  @IsString()
  @MaxLength(24)
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  firstName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  lastName?: string;

  @IsIn(WORKER_COUNTRIES)
  country!: (typeof WORKER_COUNTRIES)[number];

  @IsOptional()
  @IsString()
  @MinLength(6)
  @MaxLength(20)
  @Matches(/^[A-Z0-9]+$/i)
  referralCode?: string;

  @IsDefined()
  @ValidateNested()
  @Type(() => RegisterWorkerProfileRequestDto)
  workerProfile!: RegisterWorkerProfileRequestDto;

  @IsDefined()
  @ValidateNested()
  @Type(() => RegisterWorkerLaborInfoRequestDto)
  laborInfo!: RegisterWorkerLaborInfoRequestDto;

  @IsDefined()
  @ValidateNested()
  @Type(() => RegisterWorkerBankInfoRequestDto)
  bankInfo!: RegisterWorkerBankInfoRequestDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => RegisterWorkerDocumentsRequestDto)
  documents?: RegisterWorkerDocumentsRequestDto;
}
