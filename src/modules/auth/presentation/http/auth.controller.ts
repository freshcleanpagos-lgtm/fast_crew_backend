import { Body, Controller, Get, HttpCode, HttpStatus, Post, Query, UseGuards } from '@nestjs/common';
import { ListMyReferralsUseCase } from '../../application/use-cases/list-my-referrals.use-case';
import { LoginUseCase } from '../../application/use-cases/login.use-case';
import { RequestPasswordResetUseCase } from '../../application/use-cases/request-password-reset.use-case';
import { RegisterUseCase } from '../../application/use-cases/register.use-case';
import { ResetPasswordUseCase } from '../../application/use-cases/reset-password.use-case';
import { VerifyWorkerSignupOtpUseCase } from '../../application/use-cases/verify-worker-signup-otp.use-case';
import type { AuthenticatedSession, WorkerOtpVerificationPending } from '../../domain/auth-user.type';
import { CurrentAuthUser } from './decorators/current-auth-user.decorator';
import { ListMyReferralsQueryDto } from './dto/list-my-referrals.query.dto';
import { LoginRequestDto } from './dto/login.request.dto';
import { RegisterRequestDto } from './dto/register.request.dto';
import { RequestPasswordResetRequestDto } from './dto/request-password-reset.request.dto';
import { ResetPasswordRequestDto } from './dto/reset-password.request.dto';
import { VerifyWorkerSignupOtpRequestDto } from './dto/verify-worker-signup-otp.request.dto';
import type { AuthenticatedRequestUser } from './guards/jwt-auth.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly loginUseCase: LoginUseCase,
    private readonly registerUseCase: RegisterUseCase,
    private readonly verifyWorkerSignupOtpUseCase: VerifyWorkerSignupOtpUseCase,
    private readonly requestPasswordResetUseCase: RequestPasswordResetUseCase,
    private readonly resetPasswordUseCase: ResetPasswordUseCase,
    private readonly listMyReferralsUseCase: ListMyReferralsUseCase,
  ) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(
    @Body() body: RegisterRequestDto,
  ): Promise<AuthenticatedSession | WorkerOtpVerificationPending> {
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

  @Post('worker/verify-otp')
  @HttpCode(HttpStatus.OK)
  async verifyWorkerSignupOtp(@Body() body: VerifyWorkerSignupOtpRequestDto) {
    return this.verifyWorkerSignupOtpUseCase.execute({
      requestId: body.requestId,
      otpCode: body.otpCode,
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
}
