import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class VerifyWorkerSignupOtpRequestDto {
  @IsString()
  @IsNotEmpty()
  requestId!: string;

  @IsString()
  @Matches(/^\d{6}$/)
  otpCode!: string;
}
