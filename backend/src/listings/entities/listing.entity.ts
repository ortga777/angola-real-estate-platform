import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum ListingType {
  SALE = 'sale',
  RENT = 'rent',
}

export enum ListingStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  PAUSED = 'paused',
  EXPIRED = 'expired',
  CLOSED = 'closed',
}

export enum ListingCurrency {
  AOA = 'AOA',
  USD = 'USD',
  EUR = 'EUR',
}

export enum RentalPeriod {
  MONTH = 'month',
  YEAR = 'year',
  DAY = 'day',
}

@Entity('listings')
@Index(['propertyId'])
@Index(['status'])
@Index(['listingType'])
@Index(['publishedAt'])
export class ListingEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'property_id', type: 'uuid' })
  propertyId!: string;

  @Column({ name: 'created_by_id', type: 'uuid' })
  createdById!: string;

  @Column({ name: 'listing_type', type: 'enum', enum: ListingType })
  listingType!: ListingType;

  @Column({ type: 'enum', enum: ListingStatus, default: ListingStatus.DRAFT })
  status!: ListingStatus;

  @Column({ type: 'numeric', precision: 18, scale: 2 })
  price!: string;

  @Column({ type: 'enum', enum: ListingCurrency, default: ListingCurrency.AOA })
  currency!: ListingCurrency;

  @Column({ name: 'rental_period', type: 'enum', enum: RentalPeriod, nullable: true })
  rentalPeriod!: RentalPeriod | null;

  @Column({ type: 'varchar', length: 180 })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ name: 'published_at', type: 'timestamptz', nullable: true })
  publishedAt!: Date | null;

  @Column({ name: 'expires_at', type: 'timestamptz', nullable: true })
  expiresAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
