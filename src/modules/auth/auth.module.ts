import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import {
  AUTH_PASSWORD_HASHER,
  AUTH_PASSWORD_RESET_TOKEN_STORE,
  AUTH_REFERRAL_READER,
  AUTH_SECRET_HASHER,
  AUTH_TOKEN_ISSUER,
  AUTH_USER_AUTH_READER,
  AUTH_USER_AUTH_WRITER,
  AUTH_WORKER_SIGNUP_OTP_STORE,
} from './auth.tokens';
import { ListMyReferralsUseCase } from './application/use-cases/list-my-referrals.use-case';
import { LoginUseCase } from './application/use-cases/login.use-case';
import { RequestPasswordResetUseCase } from './application/use-cases/request-password-reset.use-case';
import { RegisterUseCase } from './application/use-cases/register.use-case';
import { ResetPasswordUseCase } from './application/use-cases/reset-password.use-case';
import { VerifyWorkerSignupOtpUseCase } from './application/use-cases/verify-worker-signup-otp.use-case';
import { BcryptPasswordHasherAdapter } from './infrastructure/adapters/bcrypt-password-hasher.adapter';
import { JwtTokenIssuerAdapter } from './infrastructure/adapters/jwt-token-issuer.adapter';
import { PrismaPasswordResetTokenStoreAdapter } from './infrastructure/adapters/prisma-password-reset-token-store.adapter';
import { PrismaReferralReaderAdapter } from './infrastructure/adapters/prisma-referral-reader.adapter';
import { PrismaUserAuthReaderAdapter } from './infrastructure/adapters/prisma-user-auth-reader.adapter';
import { PrismaUserAuthWriterAdapter } from './infrastructure/adapters/prisma-user-auth-writer.adapter';
import { PrismaWorkerSignupOtpStoreAdapter } from './infrastructure/adapters/prisma-worker-signup-otp-store.adapter';
import { Sha256SecretHasherAdapter } from './infrastructure/adapters/sha256-secret-hasher.adapter';
import { AuthController } from './presentation/http/auth.controller';
import { JwtAuthGuard } from './presentation/http/guards/jwt-auth.guard';

@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: async () => {
        const secret = process.env.JWT_ACCESS_SECRET;
        if (!secret) {
          throw new Error('JWT_ACCESS_SECRET is not defined');
        }

        return {
          secret,
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [
    LoginUseCase,
    RegisterUseCase,
    VerifyWorkerSignupOtpUseCase,
    RequestPasswordResetUseCase,
    ResetPasswordUseCase,
    ListMyReferralsUseCase,
    JwtAuthGuard,
    {
      provide: AUTH_USER_AUTH_READER,
      useClass: PrismaUserAuthReaderAdapter,
    },
    {
      provide: AUTH_USER_AUTH_WRITER,
      useClass: PrismaUserAuthWriterAdapter,
    },
    {
      provide: AUTH_PASSWORD_HASHER,
      useClass: BcryptPasswordHasherAdapter,
    },
    {
      provide: AUTH_WORKER_SIGNUP_OTP_STORE,
      useClass: PrismaWorkerSignupOtpStoreAdapter,
    },
    {
      provide: AUTH_PASSWORD_RESET_TOKEN_STORE,
      useClass: PrismaPasswordResetTokenStoreAdapter,
    },
    {
      provide: AUTH_REFERRAL_READER,
      useClass: PrismaReferralReaderAdapter,
    },
    {
      provide: AUTH_SECRET_HASHER,
      useClass: Sha256SecretHasherAdapter,
    },
    {
      provide: AUTH_TOKEN_ISSUER,
      useClass: JwtTokenIssuerAdapter,
    },
  ],
})
export class AuthModule {}
