import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { AUTHORIZATION_KEY, AuthorizationMetadata } from '../decorators/authorize.decorator';
import { AuthorizationService } from '../authorization.service';
import { AuthenticatedUser } from '../auth.types';

type AuthorizedRequest = Request & { user?: AuthenticatedUser };

@Injectable()
export class ResourceAuthorizationGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authorization: AuthorizationService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const metadata = this.reflector.getAllAndOverride<AuthorizationMetadata>(
      AUTHORIZATION_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!metadata) return true;

    const request = context.switchToHttp().getRequest<AuthorizedRequest>();
    const user = request.user;
    if (!user?.sub) throw new ForbiddenException('Authorization context is missing.');

    const rawResourceId = metadata.idParam
      ? request.params?.[metadata.idParam]
      : undefined;
    const resourceId = Array.isArray(rawResourceId) ? rawResourceId[0] : rawResourceId;

    const allowed = await this.authorization.can(
      { userId: user.sub, roles: user.roles },
      metadata.resource,
      metadata.action,
      resourceId,
    );

    if (!allowed) throw new ForbiddenException('You are not allowed to modify this resource.');
    return true;
  }
}
