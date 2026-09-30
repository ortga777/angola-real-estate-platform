import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthorizationContext } from '../auth/authorization.types';
import { PropertyPolicy } from '../properties/policies/property.policy';
import { ListingEntity } from './entities';

@Injectable()
export class ListingPolicy {
  constructor(
    @InjectRepository(ListingEntity)
    private readonly listings: Repository<ListingEntity>,
    private readonly propertyPolicy: PropertyPolicy,
  ) {}

  async can(
    context: AuthorizationContext,
    action: string,
    listingId: string,
  ): Promise<boolean> {
    const listing = await this.listings.findOneBy({ id: listingId });
    if (!listing) return false;

    if (action === 'read') {
      return listing.status === 'published';
    }

    if (!['update', 'publish'].includes(action)) {
      return false;
    }

    return this.propertyPolicy.can(context, action, listing.propertyId);
  }
}
