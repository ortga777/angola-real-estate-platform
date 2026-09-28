import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProfileEntity } from '../database/entities/profile.entity';
import { RoleEntity } from '../database/entities/role.entity';
import { UserRoleEntity } from '../database/entities/user-role.entity';
import { UserEntity } from '../database/entities/user.entity';
import { UserSessionEntity } from '../database/entities/user-session.entity';
import { PropertiesModule } from '../properties/properties.module';
import { ListingsModule } from '../listings/listings.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthorizationService } from './authorization.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { PermissionsGuard } from './guards/permissions.guard';
import { ResourceAuthorizationGuard } from './guards/resource-authorization.guard';
import { RolesGuard } from './guards/roles.guard';
import { PermissionService } from './permissions/permission.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      ProfileEntity,
      RoleEntity,
      UserRoleEntity,
      UserSessionEntity,
    ]),
    JwtModule.register({}),
    PropertiesModule,
    ListingsModule,
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    AuthorizationService,
    PermissionService,
    JwtAuthGuard,
    RolesGuard,
    PermissionsGuard,
    ResourceAuthorizationGuard,
  ],
  exports: [AuthService, AuthorizationService],
})
export class AuthModule {}
