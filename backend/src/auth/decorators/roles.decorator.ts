import { SetMetadata } from '@nestjs/common';
import { RoleCode } from '../../database/entities/role.entity';

export const ROLES_KEY = 'auth:roles';
export const Roles = (...roles: RoleCode[]) => SetMetadata(ROLES_KEY, roles);
