import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

export enum RoleCode {
  CONSUMER = 'consumer',
  OWNER = 'owner',
  AGENT = 'agent',
  COMPANY = 'company',
  MODERATOR = 'moderator',
  SUPPORT = 'support',
  ADMIN = 'admin',
}

@Entity('roles')
@Index(['code'], { unique: true })
export class RoleEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 50 })
  code!: RoleCode;

  @Column({ type: 'varchar', length: 120 })
  name!: string;
}