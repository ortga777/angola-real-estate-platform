import { ForbiddenException, Injectable } from '@nestjs/common';
import { RoleCode } from '../database/entities/role.entity';
import { PropertyPolicy } from '../properties/policies/property.policy';
import { AuthorizationContext } from './authorization.types';

@Injectable()
export class AuthorizationService {
  constructor(private readonly propertyPolicy: PropertyPolicy) {}

  async can(
    context: AuthorizationContext,
    resource: 'property',
    action: string,
    resourceId?: string,
  ): Promise<boolean> {
    if (context.roles.includes(RoleCode.ADMIN)) return true;
    if (!resourceId) throw new ForbiddenException('Resource identifier is required.');

    switch (resource) {
      case 'property':
        return this.propertyPolicy.can(context, action, resourceId);
      default:
        return false;
    }
  }
}
