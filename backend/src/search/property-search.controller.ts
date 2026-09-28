import { Controller, Get, Query } from '@nestjs/common';
import { SearchPropertiesDto } from './dto/search-properties.dto';
import { PropertySearchService } from './property-search.service';

@Controller('search/properties')
export class PropertySearchController {
  constructor(private readonly search: PropertySearchService) {}
  @Get()
  searchProperties(@Query() dto: SearchPropertiesDto) {
    return this.search.search(dto);
  }
}