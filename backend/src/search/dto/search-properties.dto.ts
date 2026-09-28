import { IsEnum, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';
import { PropertyType } from '../../properties/entities/property.entity';
import { ListingType } from '../../listings/entities/listing.entity';

export class SearchPropertiesDto {
  @IsOptional() @IsEnum(ListingType) listingType?: ListingType;
  @IsOptional() @IsEnum(PropertyType) propertyType?: PropertyType;
  @IsOptional() @IsNumber() @Min(0) minPrice?: number;
  @IsOptional() @IsNumber() @Min(0) maxPrice?: number;
  @IsOptional() @IsNumber() @Min(0) minAreaSqm?: number;
  @IsOptional() @IsNumber() @Min(0) maxAreaSqm?: number;
  @IsOptional() @IsString() province?: string;
  @IsOptional() @IsString() municipality?: string;
  @IsOptional() @IsString() neighborhood?: string;
  @IsOptional() @IsNumber() @Min(-90) @Max(90) latitude?: number;
  @IsOptional() @IsNumber() @Min(-180) @Max(180) longitude?: number;
  @IsOptional() @IsNumber() @Min(0.1) @Max(100) radiusKm?: number;
  @IsOptional() @IsNumber() @Min(1) @Max(100) limit?: number;
  @IsOptional() @IsNumber() @Min(0) offset?: number;
}