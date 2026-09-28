import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  PropertyAgentEntity,
  PropertyEntity,
  PropertyOwnerEntity,
} from './entities';
import { PropertyPolicy } from './policies/property.policy';
import { PropertiesController } from './properties.controller';
import { PropertiesService } from './properties.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PropertyEntity,
      PropertyOwnerEntity,
      PropertyAgentEntity,
    ]),
  ],
  controllers: [PropertiesController],
  providers: [PropertyPolicy, PropertiesService],
  exports: [PropertyPolicy, PropertiesService],
})
export class PropertiesModule {}
