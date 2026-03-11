import { createParamDecorator, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import type { AuthenticatedRequestUser } from '../guards/jwt-auth.guard';

export const CurrentAuthUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedRequestUser => {
    const request = ctx.switchToHttp().getRequest<{ user?: AuthenticatedRequestUser }>();
    if (!request.user) {
      throw new UnauthorizedException('Authenticated user was not found in request context');
    }
    return request.user;
  },
);
