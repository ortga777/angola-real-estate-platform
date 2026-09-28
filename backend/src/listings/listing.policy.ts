import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoleCode } from '../database/entities/role.entity';
import { AuthorizationContext } from '../auth/authorization.types';
import { ListingEntity } from './entities';

@Injectable()
export class ListingPolicy {
  constructor(@InjectRepository(ListingEntity) private readonly listings: Repository<ListingEntity>) {}

  async can(context: AuthorizationContext, action: string, listingId: string) {
    const listing = await this.listings.findOneBy({ id: listingId });
    if (!listing) return false;
    if (context.roles.includes(RoleCode.ADMIN)) return true;
    if (action === 'read') return listing.status === 'published';
    if (!['update', 'publish'].includes(action)) return false;
    return listing.createdById === context.userId;
  }
}
