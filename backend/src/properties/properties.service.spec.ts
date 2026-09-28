import { PropertiesService } from './properties.service';
import { PropertyStatus } from './entities/property.entity';

describe('PropertiesService', () => {
  const properties = {
    create: jest.fn((value) => value),
    save: jest.fn((value) => Promise.resolve({ id: 'property-1', ...value })),
    findOneBy: jest.fn(),
  };

  let service: PropertiesService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new PropertiesService(properties as never);
  });

  it('creates properties as drafts owned by the creator', async () => {
    const result = await service.create('user-1', {
      type: 'house' as never,
      title: 'Casa em Luanda',
      description: 'Uma casa',
      areaSqm: 120,
    });

    expect(properties.create).toHaveBeenCalledWith(expect.objectContaining({
      createdById: 'user-1',
      status: PropertyStatus.DRAFT,
      areaSqm: '120',
    }));
    expect(result.data.id).toBe('property-1');
  });

  it('throws when updating a missing property', async () => {
    properties.findOneBy.mockResolvedValue(null);

    await expect(service.update('missing', { title: 'Nova casa' }))
      .rejects.toThrow('Property not found.');
  });
});
