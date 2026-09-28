import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PropertiesService } from '../properties/properties.service';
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
  ) {}

  async create(userId: string, dto: CreateListingDto) {
    const property = await this.properties.findOne(dto.propertyId);
    if (!property) throw new NotFoundException('Property not found.');

    if (dto.listingType === ListingType.RENT && !dto.rentalPeriod) {
      throw new BadRequestException('Rental period is required for rental listings.');
    }

    if (dto.listingType === ListingType.SALE && dto.rentalPeriod) {
      throw new BadRequestException('Rental period is not valid for sale listings.');
    }

    const listing = this.listings.create({
      propertyId: dto.propertyId,
      createdById: userId,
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

    const property = await this.properties.findOne(listing.propertyId);
    if (!property) throw new NotFoundException('Property not found.');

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
