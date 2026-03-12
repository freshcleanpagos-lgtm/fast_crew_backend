import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ConfirmWorkerDocumentUploadUseCase } from '../../application/use-cases/confirm-worker-document-upload.use-case';
import { CreateWorkerDocumentUploadUrlUseCase } from '../../application/use-cases/create-worker-document-upload-url.use-case';
import { CreateMyAddressUseCase } from '../../application/use-cases/create-my-address.use-case';
import { DeleteMyAccountUseCase } from '../../application/use-cases/delete-my-account.use-case';
import { GetMyProfileUseCase } from '../../application/use-cases/get-my-profile.use-case';
import { GetWorkerOnboardingProgressUseCase } from '../../application/use-cases/get-worker-onboarding-progress.use-case';
import { ListMyAddressesUseCase } from '../../application/use-cases/list-my-addresses.use-case';
import { ListMyReferralsUseCase } from '../../application/use-cases/list-my-referrals.use-case';
import { LoginUseCase } from '../../application/use-cases/login.use-case';
import { RequestPasswordResetUseCase } from '../../application/use-cases/request-password-reset.use-case';
import { RegisterUseCase } from '../../application/use-cases/register.use-case';
import { ResendSignupOtpUseCase } from '../../application/use-cases/resend-signup-otp.use-case';
import { ResetPasswordUseCase } from '../../application/use-cases/reset-password.use-case';
import { SaveWorkerBankInfoUseCase } from '../../application/use-cases/save-worker-bank-info.use-case';
import { SaveWorkerCountryUseCase } from '../../application/use-cases/save-worker-country.use-case';
import { SaveWorkerLaborInfoUseCase } from '../../application/use-cases/save-worker-labor-info.use-case';
import { SubmitWorkerOnboardingUseCase } from '../../application/use-cases/submit-worker-onboarding.use-case';
import { UpdateMyProfileUseCase } from '../../application/use-cases/update-my-profile.use-case';
import { VerifyWorkerSignupOtpUseCase } from '../../application/use-cases/verify-worker-signup-otp.use-case';
import type {
  AuthenticatedSession,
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
import { ResendSignupOtpRequestDto } from './dto/resend-signup-otp.request.dto';
import { RequestPasswordResetRequestDto } from './dto/request-password-reset.request.dto';
import { ResetPasswordRequestDto } from './dto/reset-password.request.dto';
import { SaveWorkerBankInfoRequestDto } from './dto/save-worker-bank-info.request.dto';
import { SaveWorkerCountryRequestDto } from './dto/save-worker-country.request.dto';
import { SaveWorkerLaborInfoRequestDto } from './dto/save-worker-labor-info.request.dto';
import { UpdateMyProfileRequestDto } from './dto/update-my-profile.request.dto';
import { VerifyWorkerSignupOtpRequestDto } from './dto/verify-worker-signup-otp.request.dto';
import type { AuthenticatedRequestUser } from './guards/jwt-auth.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly loginUseCase: LoginUseCase,
    private readonly registerUseCase: RegisterUseCase,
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
    private readonly getWorkerOnboardingProgressUseCase: GetWorkerOnboardingProgressUseCase,
    private readonly saveWorkerCountryUseCase: SaveWorkerCountryUseCase,
    private readonly saveWorkerLaborInfoUseCase: SaveWorkerLaborInfoUseCase,
    private readonly saveWorkerBankInfoUseCase: SaveWorkerBankInfoUseCase,
    private readonly createWorkerDocumentUploadUrlUseCase: CreateWorkerDocumentUploadUrlUseCase,
    private readonly confirmWorkerDocumentUploadUseCase: ConfirmWorkerDocumentUploadUseCase,
    private readonly submitWorkerOnboardingUseCase: SubmitWorkerOnboardingUseCase,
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

  @Get('worker/onboarding/me')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async getWorkerOnboarding(@CurrentAuthUser() authUser: AuthenticatedRequestUser) {
    return this.getWorkerOnboardingProgressUseCase.execute(authUser.sub);
  }

  @Post('worker/onboarding/country')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async saveWorkerCountry(
    @CurrentAuthUser() authUser: AuthenticatedRequestUser,
    @Body() body: SaveWorkerCountryRequestDto,
  ) {
    return this.saveWorkerCountryUseCase.execute({
      userId: authUser.sub,
      country: body.country,
    });
  }

  @Post('worker/onboarding/labor-info')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async saveWorkerLaborInfo(
    @CurrentAuthUser() authUser: AuthenticatedRequestUser,
    @Body() body: SaveWorkerLaborInfoRequestDto,
  ) {
    return this.saveWorkerLaborInfoUseCase.execute({
      userId: authUser.sub,
      idNumber: body.idNumber,
      addressText: body.addressText,
      latitude: body.latitude,
      longitude: body.longitude,
      description: body.description,
      isCompany: body.isCompany,
    });
  }

  @Post('worker/onboarding/bank-info')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async saveWorkerBankInfo(
    @CurrentAuthUser() authUser: AuthenticatedRequestUser,
    @Body() body: SaveWorkerBankInfoRequestDto,
  ) {
    return this.saveWorkerBankInfoUseCase.execute({
      userId: authUser.sub,
      accountHolderName: body.accountHolderName,
      accountHolderDocumentNumber: body.accountHolderDocumentNumber,
      accountNumber: body.accountNumber,
      routingNumber: body.routingNumber,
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

  @Post('worker/onboarding/submit')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async submitWorkerOnboarding(@CurrentAuthUser() authUser: AuthenticatedRequestUser) {
    return this.submitWorkerOnboardingUseCase.execute(authUser.sub);
  }
}
