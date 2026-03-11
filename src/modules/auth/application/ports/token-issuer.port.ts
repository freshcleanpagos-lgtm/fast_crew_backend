import { AuthUserRole } from '../../domain/auth-user.type';

export interface AccessTokenPayload {
  sub: string;
  role: AuthUserRole;
}

export interface AccessTokenResult {
  token: string;
  expiresInSeconds: number;
}

export interface TokenIssuerPort {
  issueAccessToken(payload: AccessTokenPayload): Promise<AccessTokenResult>;
}
