import { RoleCode } from '../database/entities/role.entity';

export type ResourceName = 'property' | 'listing';

export interface ResourceAuthorizationRequest {
  resource: ResourceName;
  action: string;
  resourceId?: string;
}

export interface AuthorizationContext {
  userId: string;
  roles: RoleCode[];
}
