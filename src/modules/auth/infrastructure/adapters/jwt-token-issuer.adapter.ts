import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AccessTokenPayload, AccessTokenResult, TokenIssuerPort } from '../../application/ports/token-issuer.port';

const ACCESS_TOKEN_EXPIRES_IN_SECONDS = 60 * 60 * 24;

@Injectable()
export class JwtTokenIssuerAdapter implements TokenIssuerPort {
  constructor(private readonly jwtService: JwtService) {}

  async issueAccessToken(payload: AccessTokenPayload): Promise<AccessTokenResult> {
    const token = await this.jwtService.signAsync(payload, {
      expiresIn: ACCESS_TOKEN_EXPIRES_IN_SECONDS,
    });

    return {
      token,
      expiresInSeconds: ACCESS_TOKEN_EXPIRES_IN_SECONDS,
    };
  }
}
