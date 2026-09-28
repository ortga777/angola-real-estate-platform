import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { ProfileEntity } from './entities/profile.entity';
import { RoleEntity } from './entities/role.entity';
import { UserRoleEntity } from './entities/user-role.entity';
import { UserEntity } from './entities/user.entity';
import { UserSessionEntity } from './entities/user-session.entity';

export default new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [UserEntity, ProfileEntity, RoleEntity, UserRoleEntity, UserSessionEntity],
  migrations: [__dirname + '/migrations/*.{ts,js}'],
  synchronize: false,
});
