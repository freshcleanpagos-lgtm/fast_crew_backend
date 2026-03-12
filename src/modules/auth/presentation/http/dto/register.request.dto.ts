import { IsEmail, IsIn, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import type { PublicAuthRole } from '../../../domain/auth-user.type';

const PUBLIC_ROLES: PublicAuthRole[] = ['CUSTOMER', 'WORKER'];

export class RegisterRequestDto {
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
  @IsIn(PUBLIC_ROLES)
  role?: PublicAuthRole;

  @IsOptional()
  @IsString()
  @MinLength(6)
  @MaxLength(20)
  @Matches(/^[A-Z0-9]+$/i)
  referralCode?: string;

  @IsOptional()
  @IsString()
  @Matches(/^image\/(jpeg|jpg|png|webp)$/i)
  profileImageMimeType?: string;
}
