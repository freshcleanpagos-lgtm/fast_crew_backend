import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ResetPasswordRequestDto {
  @IsString()
  @IsNotEmpty()
  token!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(64)
  newPassword!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(64)
  confirmPassword!: string;
}
