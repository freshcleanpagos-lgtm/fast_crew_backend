import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

export interface AuthenticatedRequestUser {
  sub: string;
  role: 'CUSTOMER' | 'WORKER' | 'ADMIN';
  iat?: number;
  exp?: number;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<{
      headers: Record<string, string | string[] | undefined>;
      user?: AuthenticatedRequestUser;
    }>();

    const authHeader = request.headers.authorization;
    const token = this.extractBearerToken(authHeader);
    if (!token) {
      throw new UnauthorizedException('Missing or invalid authorization header');
    }

    const secret = process.env.JWT_ACCESS_SECRET;
    if (!secret) {
      throw new UnauthorizedException('JWT secret is not configured');
    }

    try {
      const payload = await this.jwtService.verifyAsync<AuthenticatedRequestUser>(token, { secret });
      request.user = payload;
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  private extractBearerToken(authHeader?: string | string[]): string | null {
    const value = Array.isArray(authHeader) ? authHeader[0] : authHeader;
    if (!value) {
      return null;
    }
    const [scheme, token] = value.split(' ');
    if (scheme !== 'Bearer' || !token) {
      return null;
    }
    return token.trim();
  }
}
