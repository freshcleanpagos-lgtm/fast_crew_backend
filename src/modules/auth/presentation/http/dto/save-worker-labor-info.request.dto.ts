import { IsBoolean, IsLatitude, IsLongitude, IsString, MaxLength, MinLength } from 'class-validator';

export class SaveWorkerLaborInfoRequestDto {
  @IsString()
  @MinLength(4)
  @MaxLength(40)
  idNumber!: string;

  @IsString()
  @MinLength(6)
  @MaxLength(220)
  addressText!: string;

  @IsLatitude()
  latitude!: number;

  @IsLongitude()
  longitude!: number;

  @IsString()
  @MinLength(8)
  @MaxLength(600)
  description!: string;

  @IsBoolean()
  isCompany!: boolean;
}
