import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { AUTH_PASSWORD_HASHER, AUTH_TOKEN_ISSUER, AUTH_USER_AUTH_READER } from '../../auth.tokens';
import type { AuthenticatedSession } from '../../domain/auth-user.type';
import type { PasswordHasherPort } from '../ports/password-hasher.port';
import type { TokenIssuerPort } from '../ports/token-issuer.port';
import type { UserAuthReaderPort } from '../ports/user-auth-reader.port';

export interface LoginCommand {
  identifier: string;
  password: string;
}

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(AUTH_USER_AUTH_READER)
    private readonly userAuthReader: UserAuthReaderPort,
    @Inject(AUTH_PASSWORD_HASHER)
    private readonly passwordHasher: PasswordHasherPort,
    @Inject(AUTH_TOKEN_ISSUER)
    private readonly tokenIssuer: TokenIssuerPort,
  ) {}

  async execute(command: LoginCommand): Promise<AuthenticatedSession> {
    const identifier = command.identifier.trim().toLowerCase();
    const user = await this.userAuthReader.findByIdentifier(identifier);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordMatches = await this.passwordHasher.compare(command.password, user.passwordHash);
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isAccountVerified && user.role !== 'ADMIN') {
      throw new UnauthorizedException('Account requires OTP verification');
    }

    const accessToken = await this.tokenIssuer.issueAccessToken({
      sub: user.id,
      role: user.role,
    });

    return {
      accessToken: accessToken.token,
      tokenType: 'Bearer',
      expiresInSeconds: accessToken.expiresInSeconds,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        referralCode: user.referralCode,
        isAccountVerified: user.isAccountVerified,
        workerOnboardingStatus: user.workerOnboardingStatus,
        hasCompletedRequiredDocuments: user.hasCompletedRequiredDocuments,
      },
    };
  }
}
