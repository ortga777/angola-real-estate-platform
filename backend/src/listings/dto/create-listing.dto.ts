import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  MaxLength,
  Min,
} from 'class-validator';
import {
  ListingCurrency,
  ListingType,
  RentalPeriod,
} from '../entities/listing.entity';

export class CreateListingDto {
  @IsUUID()
  propertyId!: string;

  @IsEnum(ListingType)
  listingType!: ListingType;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price!: number;

  @IsOptional()
  @IsEnum(ListingCurrency)
  currency?: ListingCurrency;

  @IsOptional()
  @IsEnum(RentalPeriod)
  rentalPeriod?: RentalPeriod;

  @IsString()
  @Length(3, 180)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}
