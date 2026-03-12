import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import {
  AUTH_EMAIL_SENDER,
  AUTH_FIELD_CIPHER,
  AUTH_PASSWORD_HASHER,
  AUTH_PASSWORD_RESET_TOKEN_STORE,
  AUTH_PROFILE_READER,
  AUTH_REFERRAL_READER,
  AUTH_SECRET_HASHER,
  AUTH_TOKEN_ISSUER,
  AUTH_USER_ADDRESS_REPOSITORY,
  AUTH_USER_AUTH_READER,
  AUTH_USER_AUTH_WRITER,
  AUTH_WORKER_DOCUMENT_STORAGE,
  AUTH_WORKER_ONBOARDING_REPOSITORY,
  AUTH_WORKER_SIGNUP_OTP_STORE,
} from './auth.tokens';
import { CreateMyAddressUseCase } from './application/use-cases/create-my-address.use-case';
import { ConfirmWorkerDocumentUploadUseCase } from './application/use-cases/confirm-worker-document-upload.use-case';
import { CreateWorkerDocumentUploadUrlUseCase } from './application/use-cases/create-worker-document-upload-url.use-case';
import { DeleteMyAccountUseCase } from './application/use-cases/delete-my-account.use-case';
import { GetMyProfileUseCase } from './application/use-cases/get-my-profile.use-case';
import { GetWorkerOnboardingProgressUseCase } from './application/use-cases/get-worker-onboarding-progress.use-case';
import { ListMyAddressesUseCase } from './application/use-cases/list-my-addresses.use-case';
import { ListMyReferralsUseCase } from './application/use-cases/list-my-referrals.use-case';
import { LoginUseCase } from './application/use-cases/login.use-case';
import { RequestPasswordResetUseCase } from './application/use-cases/request-password-reset.use-case';
import { RegisterUseCase } from './application/use-cases/register.use-case';
import { ResendSignupOtpUseCase } from './application/use-cases/resend-signup-otp.use-case';
import { ResetPasswordUseCase } from './application/use-cases/reset-password.use-case';
import { SaveWorkerBankInfoUseCase } from './application/use-cases/save-worker-bank-info.use-case';
import { SaveWorkerCountryUseCase } from './application/use-cases/save-worker-country.use-case';
import { SaveWorkerLaborInfoUseCase } from './application/use-cases/save-worker-labor-info.use-case';
import { SubmitWorkerOnboardingUseCase } from './application/use-cases/submit-worker-onboarding.use-case';
import { UpdateMyProfileUseCase } from './application/use-cases/update-my-profile.use-case';
import { Aes256GcmFieldCipherAdapter } from './infrastructure/adapters/aes256gcm-field-cipher.adapter';
import { NodemailerEmailSenderAdapter } from './infrastructure/adapters/nodemailer-email-sender.adapter';
import { VerifyWorkerSignupOtpUseCase } from './application/use-cases/verify-worker-signup-otp.use-case';
import { BcryptPasswordHasherAdapter } from './infrastructure/adapters/bcrypt-password-hasher.adapter';
import { JwtTokenIssuerAdapter } from './infrastructure/adapters/jwt-token-issuer.adapter';
import { PrismaPasswordResetTokenStoreAdapter } from './infrastructure/adapters/prisma-password-reset-token-store.adapter';
import { PrismaProfileReaderAdapter } from './infrastructure/adapters/prisma-profile-reader.adapter';
import { PrismaReferralReaderAdapter } from './infrastructure/adapters/prisma-referral-reader.adapter';
import { PrismaUserAddressRepositoryAdapter } from './infrastructure/adapters/prisma-user-address-repository.adapter';
import { PrismaUserAuthReaderAdapter } from './infrastructure/adapters/prisma-user-auth-reader.adapter';
import { PrismaUserAuthWriterAdapter } from './infrastructure/adapters/prisma-user-auth-writer.adapter';
import { PrismaWorkerOnboardingRepositoryAdapter } from './infrastructure/adapters/prisma-worker-onboarding-repository.adapter';
import { PrismaWorkerSignupOtpStoreAdapter } from './infrastructure/adapters/prisma-worker-signup-otp-store.adapter';
import { S3WorkerDocumentStorageAdapter } from './infrastructure/adapters/s3-worker-document-storage.adapter';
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
    ResendSignupOtpUseCase,
    VerifyWorkerSignupOtpUseCase,
    RequestPasswordResetUseCase,
    ResetPasswordUseCase,
    ListMyReferralsUseCase,
    ListMyAddressesUseCase,
    CreateMyAddressUseCase,
    DeleteMyAccountUseCase,
    GetWorkerOnboardingProgressUseCase,
    SaveWorkerCountryUseCase,
    SaveWorkerLaborInfoUseCase,
    SaveWorkerBankInfoUseCase,
    CreateWorkerDocumentUploadUrlUseCase,
    ConfirmWorkerDocumentUploadUseCase,
    SubmitWorkerOnboardingUseCase,
    GetMyProfileUseCase,
    UpdateMyProfileUseCase,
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
      provide: AUTH_USER_ADDRESS_REPOSITORY,
      useClass: PrismaUserAddressRepositoryAdapter,
    },
    {
      provide: AUTH_PROFILE_READER,
      useClass: PrismaProfileReaderAdapter,
    },
    {
      provide: AUTH_WORKER_ONBOARDING_REPOSITORY,
      useClass: PrismaWorkerOnboardingRepositoryAdapter,
    },
    {
      provide: AUTH_WORKER_DOCUMENT_STORAGE,
      useClass: S3WorkerDocumentStorageAdapter,
    },
    {
      provide: AUTH_FIELD_CIPHER,
      useClass: Aes256GcmFieldCipherAdapter,
    },
    {
      provide: AUTH_EMAIL_SENDER,
      useClass: NodemailerEmailSenderAdapter,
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
