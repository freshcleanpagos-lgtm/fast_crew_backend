import { IsEmail } from 'class-validator';

export class ResendSignupOtpRequestDto {
  @IsEmail()
  email!: string;
}
