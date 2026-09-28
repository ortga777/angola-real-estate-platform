import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { PropertyEntity } from './property.entity';

@Entity('property_owners')
@Unique('uq_property_owners_property_user', ['propertyId', 'userId'])
@Index(['propertyId'])
@Index(['userId'])
export class PropertyOwnerEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'property_id', type: 'uuid' })
  propertyId!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ name: 'ownership_percent', type: 'numeric', precision: 5, scale: 2 })
  ownershipPercent!: string;

  @ManyToOne(() => PropertyEntity)
  @JoinColumn({ name: 'property_id' })
  property!: PropertyEntity;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
