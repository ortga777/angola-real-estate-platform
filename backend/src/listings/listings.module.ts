import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PropertiesModule } from '../properties/properties.module';
import { ListingEntity } from './entities';
import { ListingPolicy } from './listing.policy';
import { ListingsController } from './listings.controller';
import { ListingsService } from './listings.service';

@Module({ imports: [TypeOrmModule.forFeature([ListingEntity]), PropertiesModule], controllers: [ListingsController], providers: [ListingPolicy, ListingsService], exports: [ListingPolicy, ListingsService] })
export class ListingsModule {}
