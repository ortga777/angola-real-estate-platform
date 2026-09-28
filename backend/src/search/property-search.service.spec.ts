import { ListingStatus } from '../listings/entities/listing.entity';
import { PropertyStatus, PropertyType } from '../properties/entities/property.entity';
import { SearchPropertiesDto } from './dto/search-properties.dto';
import { PropertySearchService } from './property-search.service';

describe('PropertySearchService', () => {
  const query = jest.fn();
  const service = new PropertySearchService({ query } as any);

  beforeEach(() => jest.clearAllMocks());

  it('searches only active properties with published, non-expired listings', async () => {
    query
      .mockResolvedValueOnce([{ id: 'p1', listingId: 'l1' }])
      .mockResolvedValueOnce([{ total: 1 }]);

    const result = await service.search({ limit: 10, offset: 0 });

    expect(result).toEqual({
      data: [{ id: 'p1', listingId: 'l1' }],
      meta: { total: 1, limit: 10, offset: 0 },
    });
    expect(query).toHaveBeenCalledTimes(2);
    expect(query.mock.calls[0][1]).toEqual([
      ListingStatus.PUBLISHED,
      PropertyStatus.ACTIVE,
      10,
      0,
    ]);
    expect(query.mock.calls[0][0]).toContain('l.status = $1');
    expect(query.mock.calls[0][0]).toContain('p.status = $2');
    expect(query.mock.calls[0][0]).toContain('(l.expires_at IS NULL OR l.expires_at > NOW())');
  });

  it('applies marketplace filters and pagination', async () => {
    query.mockResolvedValueOnce([]).mockResolvedValueOnce([{ total: 0 }]);

    await service.search({
      listingType: 'sale' as any,
      propertyType: PropertyType.HOUSE,
      minPrice: 100000,
      maxPrice: 500000,
      minAreaSqm: 80,
      maxAreaSqm: 300,
      province: 'Luanda',
      municipality: 'Talatona',
      neighborhood: 'Benfica',
      limit: 25,
      offset: 50,
    });

    const [sql, params] = query.mock.calls[0];
    expect(sql).toContain('l.listing_type = $3');
    expect(sql).toContain('p.type = $4');
    expect(sql).toContain('l.price >= $5');
    expect(sql).toContain('l.price <= $6');
    expect(sql).toContain('p.area_sqm >= $7');
    expect(sql).toContain('p.area_sqm <= $8');
    expect(sql).toContain('LOWER(p.province) = LOWER($9)');
    expect(sql).toContain('LOWER(p.municipality) = LOWER($10)');
    expect(sql).toContain('LOWER(p.neighborhood) = LOWER($11)');
    expect(params).toEqual([
      ListingStatus.PUBLISHED,
      PropertyStatus.ACTIVE,
      'sale',
      PropertyType.HOUSE,
      100000,
      500000,
      80,
      300,
      'Luanda',
      'Talatona',
      'Benfica',
      25,
      50,
    ]);
  });

  it('builds a PostGIS radius filter and returns distance', async () => {
    query.mockResolvedValueOnce([]).mockResolvedValueOnce([{ total: 0 }]);

    await service.search({
      latitude: -8.91,
      longitude: 13.18,
      radiusKm: 10,
    });

    const [sql, params] = query.mock.calls[0];
    expect(sql).toContain('ST_DWithin');
    expect(sql).toContain('ST_Distance');
    expect(params).toEqual([
      ListingStatus.PUBLISHED,
      PropertyStatus.ACTIVE,
      13.18,
      -8.91,
      10000,
      20,
      0,
    ]);
  });

  it('uses defaults when pagination is omitted', async () => {
    query.mockResolvedValueOnce([]).mockResolvedValueOnce([{ total: 0 }]);

    const result = await service.search({});

    expect(result.meta).toEqual({ total: 0, limit: 20, offset: 0 });
  });
});
