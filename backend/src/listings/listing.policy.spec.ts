import { ListingStatus } from './entities';
import { ListingPolicy } from './listing.policy';
import { RoleCode } from '../database/entities/role.entity';

describe('ListingPolicy', () => {
  const listings = {
    findOneBy: jest.fn(),
  };

  const propertyPolicy = {
    can: jest.fn(),
  };

  let policy: ListingPolicy;

  beforeEach(() => {
    jest.clearAllMocks();
    policy = new ListingPolicy(
      listings as never,
      propertyPolicy as never,
    );
  });

  it('allows public reads only for published listings', async () => {
    listings.findOneBy.mockResolvedValue({ id: 'listing-1', status: ListingStatus.PUBLISHED });

    await expect(
      policy.can({ userId: 'user-1', roles: [RoleCode.CONSUMER] }, 'read', 'listing-1'),
    ).resolves.toBe(true);

    listings.findOneBy.mockResolvedValue({ id: 'listing-2', status: ListingStatus.DRAFT });

    await expect(
      policy.can({ userId: 'user-1', roles: [RoleCode.CONSUMER] }, 'read', 'listing-2'),
    ).resolves.toBe(false);
  });

  it('delegates listing management authorization to the property policy', async () => {
    listings.findOneBy.mockResolvedValue({
      id: 'listing-1',
      propertyId: 'property-1',
      createdById: 'creator-1',
      status: ListingStatus.DRAFT,
    });
    propertyPolicy.can.mockResolvedValue(true);

    await expect(
      policy.can(
        { userId: 'agent-1', roles: [RoleCode.AGENT] },
        'publish',
        'listing-1',
      ),
    ).resolves.toBe(true);

    expect(propertyPolicy.can).toHaveBeenCalledWith(
      { userId: 'agent-1', roles: [RoleCode.AGENT] },
      'publish',
      'property-1',
    );
  });

  it('denies management of a listing when the user lacks property access', async () => {
    listings.findOneBy.mockResolvedValue({
      id: 'listing-1',
      propertyId: 'property-1',
      createdById: 'creator-1',
      status: ListingStatus.DRAFT,
    });
    propertyPolicy.can.mockResolvedValue(false);

    await expect(
      policy.can(
        { userId: 'other-user', roles: [RoleCode.CONSUMER] },
        'update',
        'listing-1',
      ),
    ).resolves.toBe(false);
  });

  it('denies unsupported actions', async () => {
    listings.findOneBy.mockResolvedValue({
      id: 'listing-1',
      propertyId: 'property-1',
      createdById: 'creator-1',
      status: ListingStatus.DRAFT,
    });

    await expect(
      policy.can(
        { userId: 'user-1', roles: [RoleCode.CONSUMER] },
        'delete',
        'listing-1',
      ),
    ).resolves.toBe(false);

    expect(propertyPolicy.can).not.toHaveBeenCalled();
  });

  it('denies access when the listing does not exist', async () => {
    listings.findOneBy.mockResolvedValue(null);

    await expect(
      policy.can(
        { userId: 'user-1', roles: [RoleCode.CONSUMER] },
        'update',
        'missing',
      ),
    ).resolves.toBe(false);
  });
});
