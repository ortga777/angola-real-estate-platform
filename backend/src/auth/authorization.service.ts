import { ForbiddenException, Injectable } from '@nestjs/common';
import { AuthorizationContext, ResourceName } from './authorization.types';
import { PropertyPolicy } from '../properties/policies/property.policy';

@Injectable()
export class AuthorizationService {
  constructor(private readonly propertyPolicy: PropertyPolicy) {}

  async can(
    context: AuthorizationContext,
    resource: ResourceName,
    action: string,
    resourceId?: string,
  ): Promise<boolean> {
    if (context.roles.includes('admin' as never)) return true;
    if (!resourceId) {
      throw new ForbiddenException('Resource identifier is required.');
    }

    switch (resource) {
      case 'property':
        return this.propertyPolicy.can(context, action, resourceId);
      default:
        return false;
    }
  }
}
