import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoleCode, RoleEntity } from '../../database/entities/role.entity';
import { UserRoleEntity } from '../../database/entities/user-role.entity';

export const ROLE_PERMISSIONS: Record<RoleCode, string[]> = {
  [RoleCode.CONSUMER]: ['profile:read', 'profile:update', 'favorite:create', 'favorite:delete', 'lead:create', 'visit:create'],
  [RoleCode.OWNER]: ['profile:read', 'profile:update', 'property:create', 'property:update', 'listing:create', 'listing:update', 'lead:read', 'visit:read'],
  [RoleCode.AGENT]: ['profile:read', 'profile:update', 'property:create', 'property:update', 'listing:create', 'listing:update', 'lead:read', 'lead:update', 'visit:create', 'visit:update', 'client:read', 'client:update'],
  [RoleCode.COMPANY]: ['profile:read', 'profile:update', 'company:read', 'company:update', 'agent:read', 'agent:manage', 'property:read', 'property:manage', 'listing:manage', 'listing:create', 'listing:update', 'lead:read', 'lead:manage', 'analytics:read'],
  [RoleCode.MODERATOR]: ['property:read', 'property:moderate', 'listing:read', 'listing:moderate', 'report:read', 'report:resolve'],
  [RoleCode.SUPPORT]: ['profile:read', 'user:read', 'lead:read', 'visit:read', 'report:read'],
  [RoleCode.ADMIN]: ['*'],
};

@Injectable()
export class PermissionService {
  constructor(
    @InjectRepository(UserRoleEntity)
    private readonly userRoles: Repository<UserRoleEntity>,
    @InjectRepository(RoleEntity)
    private readonly roles: Repository<RoleEntity>,
  ) {
    void this.roles;
  }

  async userHasPermissions(userId: string, required: string[]): Promise<boolean> {
    const rows = await this.userRoles.find({
      where: { userId },
      relations: { role: true },
    });
    const permissions = new Set(
      rows.flatMap((row) => ROLE_PERMISSIONS[row.role.code] ?? []),
    );
    return required.every((permission) => permissions.has('*') || permissions.has(permission));
  }
}
