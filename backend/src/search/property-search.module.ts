import { Module } from '@nestjs/common';
import { PropertySearchController } from './property-search.controller';
import { PropertySearchService } from './property-search.service';

@Module({
  controllers: [PropertySearchController],
  providers: [PropertySearchService],
})
export class PropertySearchModule {}