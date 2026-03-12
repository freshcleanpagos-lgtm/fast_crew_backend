import { IsEmail, Matches } from 'class-validator';

export class VerifyWorkerSignupOtpRequestDto {
  @IsEmail()
  email!: string;

  @Matches(/^\d{6}$/)
  otpCode!: string;
}
