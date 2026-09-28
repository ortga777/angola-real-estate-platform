import { DataSource } from 'typeorm';
import { RoleCode } from '../entities/role.entity';

const roles = [
  [RoleCode.CONSUMER, 'Consumer'],
  [RoleCode.OWNER, 'Property Owner'],
  [RoleCode.AGENT, 'Real Estate Agent'],
  [RoleCode.COMPANY, 'Real Estate Company'],
  [RoleCode.MODERATOR, 'Moderator'],
  [RoleCode.SUPPORT, 'Support'],
  [RoleCode.ADMIN, 'Administrator'],
] as const;

export async function seedRoles(dataSource: DataSource): Promise<void> {
  await dataSource
    .createQueryBuilder()
    .insert()
    .into('roles')
    .values(roles.map(([code, name]) => ({ code, name })))
    .orIgnore()
    .execute();
}