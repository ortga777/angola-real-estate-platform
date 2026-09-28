import { RoleCode } from '../database/entities/role.entity';

export interface AuthenticatedUser {
  sub: string;
  roles: RoleCode[];
}

export interface RequestWithUser {
  user: AuthenticatedUser;
}
