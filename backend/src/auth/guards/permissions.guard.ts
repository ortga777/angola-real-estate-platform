import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RequestWithUser } from '../auth.types';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { PermissionService } from '../permissions/permission.service';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly permissionService: PermissionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required?.length) return true;

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    if (!request.user?.sub) throw new ForbiddenException('Insufficient permissions.');

    const allowed = await this.permissionService.userHasPermissions(request.user.sub, required);
    if (!allowed) throw new ForbiddenException('Insufficient permissions.');
    return true;
  }
}
