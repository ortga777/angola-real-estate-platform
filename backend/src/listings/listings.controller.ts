import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { RequestWithUser } from '../auth/auth.types';
import { Authorize } from '../auth/decorators/authorize.decorator';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { ResourceAuthorizationGuard } from '../auth/guards/resource-authorization.guard';
import { CreateListingDto, UpdateListingDto } from './dto';
import { ListingsService } from './listings.service';

@Controller('listings')
export class ListingsController {
  constructor(private readonly listings: ListingsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('listing:create')
  create(@Req() request: RequestWithUser, @Body() dto: CreateListingDto) { return this.listings.create(request.user.sub, dto); }

  @Get(':id') findOne(@Param('id') id: string) { return this.listings.findOne(id); }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard, ResourceAuthorizationGuard)
  @Permissions('listing:update') @Authorize('listing', 'update')
  update(@Param('id') id: string, @Body() dto: UpdateListingDto) { return this.listings.update(id, dto); }

  @Post(':id/publish')
  @UseGuards(JwtAuthGuard, PermissionsGuard, ResourceAuthorizationGuard)
  @Permissions('listing:update') @Authorize('listing', 'publish')
  publish(@Param('id') id: string) { return this.listings.publish(id); }

  @Post(':id/pause')
  @UseGuards(JwtAuthGuard, PermissionsGuard, ResourceAuthorizationGuard)
  @Permissions('listing:update') @Authorize('listing', 'update')
  pause(@Param('id') id: string) { return this.listings.pause(id); }

  @Post(':id/close')
  @UseGuards(JwtAuthGuard, PermissionsGuard, ResourceAuthorizationGuard)
  @Permissions('listing:update') @Authorize('listing', 'update')
  close(@Param('id') id: string) { return this.listings.close(id); }
}
