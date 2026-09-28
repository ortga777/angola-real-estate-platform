import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PropertiesService } from '../properties/properties.service';
import { PropertyPolicy } from '../properties/policies/property.policy';
import { AuthenticatedUser } from '../auth/auth.types';
import {
  CreateListingDto,
  UpdateListingDto,
} from './dto';
import {
  ListingEntity,
  ListingStatus,
  ListingType,
  RentalPeriod,
} from './entities';

@Injectable()
export class ListingsService {
  constructor(
    @InjectRepository(ListingEntity)
    private readonly listings: Repository<ListingEntity>,
    private readonly properties: PropertiesService,
    private readonly propertyPolicy: PropertyPolicy,
  ) {}

  async create(user: AuthenticatedUser, dto: CreateListingDto) {
    const propertyResult = await this.properties.findOne(dto.propertyId);
    const property = propertyResult.data;
    if (!(await this.propertyPolicy.can({ userId: user.sub, roles: user.roles }, 'create_listing', dto.propertyId))) {
      throw new BadRequestException('You are not authorized to create a listing for this property.');
    }

    if (dto.listingType === ListingType.RENT && !dto.rentalPeriod) {
      throw new BadRequestException('Rental period is required for rental listings.');
    }

    if (dto.listingType === ListingType.SALE && dto.rentalPeriod) {
      throw new BadRequestException('Rental period is not valid for sale listings.');
    }

    const listing = this.listings.create({
      propertyId: dto.propertyId,
      createdById: user.sub,
      listingType: dto.listingType,
      status: ListingStatus.DRAFT,
      price: String(dto.price),
      currency: dto.currency ?? 'AOA',
      rentalPeriod: dto.rentalPeriod ?? null,
      title: dto.title,
      description: dto.description ?? null,
      expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
      publishedAt: null,
    });

    return { data: await this.listings.save(listing) };
  }

  async findOne(id: string) {
    const listing = await this.listings.findOneBy({ id });
    if (!listing) throw new NotFoundException('Listing not found.');
    return { data: listing };
  }

  async findPublic(id: string) {
    const listing = await this.listings.findOneBy({ id, status: ListingStatus.PUBLISHED });
    if (!listing) throw new NotFoundException('Listing not found.');
    return { data: listing };
  }

  async update(id: string, dto: UpdateListingDto) {
    const listing = await this.listings.findOneBy({ id });
    if (!listing) throw new NotFoundException('Listing not found.');

    const listingType = dto.listingType ?? listing.listingType;
    const rentalPeriod = dto.rentalPeriod === undefined ? listing.rentalPeriod : dto.rentalPeriod;

    if (listingType === ListingType.RENT && !rentalPeriod) {
      throw new BadRequestException('Rental period is required for rental listings.');
    }

    if (listingType === ListingType.SALE && rentalPeriod) {
      throw new BadRequestException('Rental period is not valid for sale listings.');
    }

    Object.assign(listing, {
      ...dto,
      ...(dto.price !== undefined ? { price: String(dto.price) } : {}),
      ...(dto.expiresAt !== undefined ? { expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null } : {}),
      rentalPeriod,
    });

    return { data: await this.listings.save(listing) };
  }

  async publish(id: string) {
    const listing = await this.listings.findOneBy({ id });
    if (!listing) throw new NotFoundException('Listing not found.');

    const propertyResult = await this.properties.findOne(listing.propertyId);
    const property = propertyResult.data;
    if (property.status === 'archived') throw new BadRequestException('Archived properties cannot be published.');

    if (listing.expiresAt && listing.expiresAt <= new Date()) {
      throw new BadRequestException('Listing expiration must be in the future.');
    }

    listing.status = ListingStatus.PUBLISHED;
    listing.publishedAt = new Date();

    return { data: await this.listings.save(listing) };
  }

  async pause(id: string) {
    const listing = await this.listings.findOneBy({ id });
    if (!listing) throw new NotFoundException('Listing not found.');
    listing.status = ListingStatus.PAUSED;
    return { data: await this.listings.save(listing) };
  }

  async close(id: string) {
    const listing = await this.listings.findOneBy({ id });
    if (!listing) throw new NotFoundException('Listing not found.');
    listing.status = ListingStatus.CLOSED;
    return { data: await this.listings.save(listing) };
  }
}
