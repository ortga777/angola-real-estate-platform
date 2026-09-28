import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { CreatePropertyDto, UpdatePropertyDto } from './dto';
import { PropertiesService } from './properties.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { ResourceAuthorizationGuard } from '../auth/guards/resource-authorization.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { Authorize } from '../auth/decorators/authorize.decorator';
import { RequestWithUser } from '../auth/auth.types';

@Controller('properties')
export class PropertiesController {
  constructor(private readonly properties: PropertiesService) {}

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('property:create')
  @Post()
  create(@Body() dto: CreatePropertyDto, @Req() request: RequestWithUser) {
    return this.properties.create(request.user.sub, dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.properties.findPublic(id);
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard, ResourceAuthorizationGuard)
  @Permissions('property:update')
  @Authorize('property', 'update')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdatePropertyDto) {
    return this.properties.update(id, dto);
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard, ResourceAuthorizationGuard)
  @Permissions('property:update')
  @Authorize('property', 'delete')
  @Patch(':id/archive')
  archive(@Param('id') id: string) {
    return this.properties.archive(id);
  }
}
