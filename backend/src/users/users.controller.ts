import { Controller, Get, Patch, Body, Req, UseGuards } from '@nestjs/common';
import { RequestWithUser } from '../auth/auth.types';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { UpdateProfileDto } from './dto';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get('me')
  @Permissions('profile:read')
  @UseGuards(PermissionsGuard)
  getMe(@Req() request: RequestWithUser) {
    return this.users.getMe(request.user.sub);
  }

  @Patch('me/profile')
  @Permissions('profile:update')
  @UseGuards(PermissionsGuard)
  updateProfile(
    @Req() request: RequestWithUser,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.users.updateProfile(request.user.sub, dto);
  }
}
