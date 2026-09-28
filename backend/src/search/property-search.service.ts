import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ListingStatus } from '../listings/entities/listing.entity';
import { PropertyStatus } from '../properties/entities/property.entity';
import { SearchPropertiesDto } from './dto/search-properties.dto';

@Injectable()
export class PropertySearchService {
  constructor(private readonly dataSource: DataSource) {}

  async search(dto: SearchPropertiesDto) {
    const limit = dto.limit ?? 20;
    const offset = dto.offset ?? 0;
    const params: unknown[] = [ListingStatus.PUBLISHED, PropertyStatus.ACTIVE];
    const where: string[] = [
      'l.status = $1',
      'p.status = $2',
      '(l.expires_at IS NULL OR l.expires_at > NOW())',
    ];
    const add = (sql: string, value: unknown) => {
      params.push(value);
      where.push(sql.replace('?', '$' + params.length));
    };

    if (dto.listingType) add('l.listing_type = ?', dto.listingType);
    if (dto.propertyType) add('p.type = ?', dto.propertyType);
    if (dto.minPrice !== undefined) add('l.price >= ?', dto.minPrice);
    if (dto.maxPrice !== undefined) add('l.price <= ?', dto.maxPrice);
    if (dto.minAreaSqm !== undefined) add('p.area_sqm >= ?', dto.minAreaSqm);
    if (dto.maxAreaSqm !== undefined) add('p.area_sqm <= ?', dto.maxAreaSqm);
    if (dto.province) add('LOWER(p.province) = LOWER(?)', dto.province.trim());
    if (dto.municipality) add('LOWER(p.municipality) = LOWER(?)', dto.municipality.trim());
    if (dto.neighborhood) add('LOWER(p.neighborhood) = LOWER(?)', dto.neighborhood.trim());

    let distanceSql = 'NULL::double precision';
    if (dto.latitude !== undefined && dto.longitude !== undefined && dto.radiusKm !== undefined) {
      const lonIndex = params.length + 1;
      const latIndex = params.length + 2;
      const radiusIndex = params.length + 3;
      params.push(dto.longitude, dto.latitude, dto.radiusKm * 1000);
      const point = 'ST_SetSRID(ST_MakePoint($' + lonIndex + ', $' + latIndex + '), 4326)::geography';
      where.push('p.location IS NOT NULL AND ST_DWithin(p.location, ' + point + ', $' + radiusIndex + ')');
      distanceSql = 'ST_Distance(p.location, ' + point + ')';
    }

    const limitIndex = params.length + 1;
    const offsetIndex = params.length + 2;
    params.push(limit, offset);

    const sql = 'SELECT p.id, p.title, p.type, p.area_sqm AS "areaSqm", ' +
      'p.address_line AS "addressLine", p.neighborhood, p.municipality, p.province, ' +
      'p.country_code AS "countryCode", l.id AS "listingId", l.listing_type AS "listingType", ' +
      'l.price, l.currency, l.rental_period AS "rentalPeriod", ' + distanceSql + ' AS "distanceMeters" ' +
      'FROM properties p INNER JOIN listings l ON l.property_id = p.id WHERE ' + where.join(' AND ') +
      ' ORDER BY ' + distanceSql + ' ASC NULLS LAST, l.published_at DESC LIMIT $' + limitIndex + ' OFFSET $' + offsetIndex;

    const countSql = 'SELECT COUNT(*)::int AS total FROM properties p INNER JOIN listings l ON l.property_id = p.id WHERE ' + where.join(' AND ');

    const [items, countRows] = await Promise.all([
      this.dataSource.query(sql, params),
      this.dataSource.query(countSql, params.slice(0, -2)),
    ]);

    return { data: items, meta: { total: countRows[0]?.total ?? 0, limit, offset } };
  }
}