import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ConfirmWorkerDocumentUploadUseCase } from '../../application/use-cases/confirm-worker-document-upload.use-case';
import { CreateWorkerDocumentUploadUrlUseCase } from '../../application/use-cases/create-worker-document-upload-url.use-case';
import { CreateMyAddressUseCase } from '../../application/use-cases/create-my-address.use-case';
import { DeleteMyAccountUseCase } from '../../application/use-cases/delete-my-account.use-case';
import { GetMyProfileUseCase } from '../../application/use-cases/get-my-profile.use-case';
import { ListMyAddressesUseCase } from '../../application/use-cases/list-my-addresses.use-case';
import { ListMyReferralsUseCase } from '../../application/use-cases/list-my-referrals.use-case';
import { LoginUseCase } from '../../application/use-cases/login.use-case';
import { RequestPasswordResetUseCase } from '../../application/use-cases/request-password-reset.use-case';
import { RegisterUseCase } from '../../application/use-cases/register.use-case';
import { RegisterWorkerUseCase } from '../../application/use-cases/register-worker.use-case';
import { ResendSignupOtpUseCase } from '../../application/use-cases/resend-signup-otp.use-case';
import { ResetPasswordUseCase } from '../../application/use-cases/reset-password.use-case';
import { UpdateMyProfileUseCase } from '../../application/use-cases/update-my-profile.use-case';
import { VerifyWorkerSignupOtpUseCase } from '../../application/use-cases/verify-worker-signup-otp.use-case';
import type {
  AuthenticatedSession,
  WorkerRegistrationPendingVerification,
  WorkerOnboardingPending,
  WorkerOtpVerificationPending,
} from '../../domain/auth-user.type';
import { CurrentAuthUser } from './decorators/current-auth-user.decorator';
import { ConfirmWorkerDocumentUploadRequestDto } from './dto/confirm-worker-document-upload.request.dto';
import { CreateWorkerDocumentUploadUrlRequestDto } from './dto/create-worker-document-upload-url.request.dto';
import { CreateMyAddressRequestDto } from './dto/create-my-address.request.dto';
import { ListMyAddressesQueryDto } from './dto/list-my-addresses.query.dto';
import { ListMyReferralsQueryDto } from './dto/list-my-referrals.query.dto';
import { LoginRequestDto } from './dto/login.request.dto';
import { RegisterRequestDto } from './dto/register.request.dto';
import { RegisterWorkerRequestDto } from './dto/register-worker.request.dto';
import { ResendSignupOtpRequestDto } from './dto/resend-signup-otp.request.dto';
import { RequestPasswordResetRequestDto } from './dto/request-password-reset.request.dto';
import { ResetPasswordRequestDto } from './dto/reset-password.request.dto';
import { UpdateMyProfileRequestDto } from './dto/update-my-profile.request.dto';
import { VerifyWorkerSignupOtpRequestDto } from './dto/verify-worker-signup-otp.request.dto';
import type { AuthenticatedRequestUser } from './guards/jwt-auth.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly loginUseCase: LoginUseCase,
    private readonly registerUseCase: RegisterUseCase,
    private readonly registerWorkerUseCase: RegisterWorkerUseCase,
    private readonly verifyWorkerSignupOtpUseCase: VerifyWorkerSignupOtpUseCase,
    private readonly resendSignupOtpUseCase: ResendSignupOtpUseCase,
    private readonly requestPasswordResetUseCase: RequestPasswordResetUseCase,
    private readonly resetPasswordUseCase: ResetPasswordUseCase,
    private readonly getMyProfileUseCase: GetMyProfileUseCase,
    private readonly updateMyProfileUseCase: UpdateMyProfileUseCase,
    private readonly listMyAddressesUseCase: ListMyAddressesUseCase,
    private readonly createMyAddressUseCase: CreateMyAddressUseCase,
    private readonly deleteMyAccountUseCase: DeleteMyAccountUseCase,
    private readonly listMyReferralsUseCase: ListMyReferralsUseCase,
    private readonly createWorkerDocumentUploadUrlUseCase: CreateWorkerDocumentUploadUrlUseCase,
    private readonly confirmWorkerDocumentUploadUseCase: ConfirmWorkerDocumentUploadUseCase,
  ) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(
    @Body() body: RegisterRequestDto,
  ): Promise<WorkerOnboardingPending | WorkerOtpVerificationPending> {
    return this.registerUseCase.execute({
      email: body.email,
      username: body.username,
      password: body.password,
      confirmPassword: body.confirmPassword,
      role: body.role,
      referralCode: body.referralCode,
      firstName: body.firstName,
      lastName: body.lastName,
      phone: body.phone,
      profileImageMimeType: body.profileImageMimeType,
    });
  }

  @Post('register/worker')
  @HttpCode(HttpStatus.CREATED)
  async registerWorker(
    @Body() body: RegisterWorkerRequestDto,
  ): Promise<WorkerRegistrationPendingVerification> {
    return this.registerWorkerUseCase.execute({
      email: body.email,
      username: body.username,
      password: body.password,
      confirmPassword: body.confirmPassword,
      phone: body.phone,
      firstName: body.firstName,
      lastName: body.lastName,
      country: body.country,
      referralCode: body.referralCode,
      workerProfile: {
        workerType: body.workerProfile.workerType,
        serviceCategory: body.workerProfile.serviceCategory,
        description: body.workerProfile.description,
        address: body.workerProfile.address,
        latitude: body.workerProfile.latitude,
        longitude: body.workerProfile.longitude,
      },
      laborInfo: {
        idNumber: body.laborInfo.idNumber,
        experienceYears: body.laborInfo.experienceYears,
        specialties: body.laborInfo.specialties,
      },
      bankInfo: {
        bankName: body.bankInfo.bankName,
        accountType: body.bankInfo.accountType,
        accountHolder: body.bankInfo.accountHolder,
        accountNumber: body.bankInfo.accountNumber,
        routingNumber: body.bankInfo.routingNumber,
      },
      documents: body.documents
        ? {
            profileImageKey: body.documents.profileImageKey,
            idFrontKey: body.documents.idFrontKey,
            idBackKey: body.documents.idBackKey,
            polizaKey: body.documents.polizaKey,
            arlKey: body.documents.arlKey,
          }
        : undefined,
    });
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() body: LoginRequestDto): Promise<AuthenticatedSession> {
    return this.loginUseCase.execute({
      identifier: body.identifier,
      password: body.password,
    });
  }

  @Post('verify-otp')
  @HttpCode(HttpStatus.OK)
  async verifySignupOtp(@Body() body: VerifyWorkerSignupOtpRequestDto) {
    return this.verifyWorkerSignupOtpUseCase.execute({
      email: body.email,
      otpCode: body.otpCode,
    });
  }

  @Post('worker/verify-otp')
  @HttpCode(HttpStatus.OK)
  async verifyWorkerSignupOtp(@Body() body: VerifyWorkerSignupOtpRequestDto) {
    return this.verifySignupOtp(body);
  }

  @Post('otp/resend')
  @HttpCode(HttpStatus.OK)
  async resendSignupOtp(@Body() body: ResendSignupOtpRequestDto) {
    return this.resendSignupOtpUseCase.execute({
      email: body.email,
    });
  }

  @Post('forgot-password/request')
  @HttpCode(HttpStatus.OK)
  async requestPasswordReset(@Body() body: RequestPasswordResetRequestDto) {
    return this.requestPasswordResetUseCase.execute({
      email: body.email,
    });
  }

  @Post('forgot-password/reset')
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body() body: ResetPasswordRequestDto) {
    return this.resetPasswordUseCase.execute({
      token: body.token,
      newPassword: body.newPassword,
      confirmPassword: body.confirmPassword,
    });
  }

  @Get('profile/me')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async getMyProfile(@CurrentAuthUser() authUser: AuthenticatedRequestUser) {
    return this.getMyProfileUseCase.execute(authUser.sub);
  }

  @Patch('profile/me')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async updateMyProfile(
    @CurrentAuthUser() authUser: AuthenticatedRequestUser,
    @Body() body: UpdateMyProfileRequestDto,
  ) {
    return this.updateMyProfileUseCase.execute({
      userId: authUser.sub,
      firstName: body.firstName,
      lastName: body.lastName,
      phone: body.phone,
      profileImageMimeType: body.profileImageMimeType,
      workerCountry: body.workerCountry,
      workerIdNumber: body.workerIdNumber,
      workerAddressText: body.workerAddressText,
      workerLatitude: body.workerLatitude,
      workerLongitude: body.workerLongitude,
      workerDescription: body.workerDescription,
      workerIsCompany: body.workerIsCompany,
    });
  }

  @Get('addresses/me')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async listMyAddresses(
    @CurrentAuthUser() authUser: AuthenticatedRequestUser,
    @Query() query: ListMyAddressesQueryDto,
  ) {
    return this.listMyAddressesUseCase.execute({
      userId: authUser.sub,
      limit: query.limit,
      offset: query.offset,
    });
  }

  @Post('addresses/me')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async createMyAddress(
    @CurrentAuthUser() authUser: AuthenticatedRequestUser,
    @Body() body: CreateMyAddressRequestDto,
  ) {
    return this.createMyAddressUseCase.execute({
      userId: authUser.sub,
      label: body.label,
      zone: body.zone,
      street: body.street,
      address: body.address,
      city: body.city,
      latitude: body.latitude,
      longitude: body.longitude,
    });
  }

  @Delete('account/me')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async deleteMyAccount(@CurrentAuthUser() authUser: AuthenticatedRequestUser) {
    return this.deleteMyAccountUseCase.execute(authUser.sub);
  }

  @Get('referrals/me')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async listMyReferrals(
    @CurrentAuthUser() authUser: AuthenticatedRequestUser,
    @Query() query: ListMyReferralsQueryDto,
  ) {
    return this.listMyReferralsUseCase.execute({
      ownerUserId: authUser.sub,
      limit: query.limit,
      offset: query.offset,
    });
  }

  @Post('worker/onboarding/documents/presign-upload')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async createWorkerDocumentUploadUrl(
    @CurrentAuthUser() authUser: AuthenticatedRequestUser,
    @Body() body: CreateWorkerDocumentUploadUrlRequestDto,
  ) {
    return this.createWorkerDocumentUploadUrlUseCase.execute({
      userId: authUser.sub,
      documentType: body.documentType,
      mimeType: body.mimeType,
    });
  }

  @Post('worker/onboarding/documents/confirm-upload')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async confirmWorkerDocumentUpload(
    @CurrentAuthUser() authUser: AuthenticatedRequestUser,
    @Body() body: ConfirmWorkerDocumentUploadRequestDto,
  ) {
    return this.confirmWorkerDocumentUploadUseCase.execute({
      userId: authUser.sub,
      documentType: body.documentType,
      objectKey: body.objectKey,
      mimeType: body.mimeType,
      sizeBytes: body.sizeBytes,
    });
  }

}
