import { BadRequestException } from '@nestjs/common';
import { ListingsService } from './listings.service';
import { ListingCurrency, ListingStatus, ListingType } from './entities';

describe('ListingsService', () => {
  const listings = {
    create: jest.fn((value: any) => ({ id: 'listing-1', ...value })),
    save: jest.fn(async (value: any) => value),
    findOneBy: jest.fn(),
  };
  const properties = { findOne: jest.fn() };
  const propertyPolicy = { can: jest.fn() };

  let service: ListingsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ListingsService(
      listings as never,
      properties as never,
      propertyPolicy as never,
    );
  });

  it('requires a rental period for rental listings', async () => {
    properties.findOne.mockResolvedValue({ data: { id: 'property-1', status: 'draft' } });
    propertyPolicy.can.mockResolvedValue(true);

    await expect(service.create(
      { sub: 'agent-1', roles: ['agent'] as never },
      {
        propertyId: 'property-1',
        listingType: ListingType.RENT,
        price: 100000,
        currency: ListingCurrency.AOA,
        title: 'Apartamento',
      },
    )).rejects.toBeInstanceOf(BadRequestException);
  });

  it('creates a sale listing as a draft', async () => {
    properties.findOne.mockResolvedValue({ data: { id: 'property-1', status: 'draft' } });
    propertyPolicy.can.mockResolvedValue(true);

    const result = await service.create(
      { sub: 'agent-1', roles: ['agent'] as never },
      {
        propertyId: 'property-1',
        listingType: ListingType.SALE,
        price: 25000000,
        currency: ListingCurrency.AOA,
        title: 'Apartamento',
      },
    );

    expect(result.data).toMatchObject({
      status: ListingStatus.DRAFT,
      createdById: 'agent-1',
    });
  });
});
