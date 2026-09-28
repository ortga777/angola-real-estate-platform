import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  PropertyAgentEntity,
  PropertyEntity,
  PropertyOwnerEntity,
} from './entities';
import { PropertyPolicy } from './policies/property.policy';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PropertyEntity,
      PropertyOwnerEntity,
      PropertyAgentEntity,
    ]),
  ],
  providers: [PropertyPolicy],
  exports: [PropertyPolicy],
})
export class PropertiesModule {}
