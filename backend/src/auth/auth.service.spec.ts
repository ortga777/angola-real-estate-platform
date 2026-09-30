import { AuthService } from './auth.service';
import { UserStatus } from '../database/entities/user.entity';

describe('AuthService', () => {
  const users = {
    findOne: jest.fn(),
    findOneBy: jest.fn(),
    save: jest.fn(),
  };
  const profiles = { save: jest.fn(), create: jest.fn() };
  const roles = { findOneByOrFail: jest.fn() };
  const userRoles = { find: jest.fn(), save: jest.fn(), create: jest.fn() };
  const sessions = {
    findOne: jest.fn(),
    save: jest.fn(),
    create: jest.fn((value) => value),
  };
  const jwt = { signAsync: jest.fn().mockResolvedValue('access-token') };
  const dataSource = { transaction: jest.fn() };

  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    dataSource.transaction.mockImplementation(async (callback: (manager: any) => unknown) => callback({
      getRepository: (entity: unknown) => entity,
    }));
    process.env.JWT_ACCESS_SECRET = 'test-secret';
    service = new AuthService(
      users as never,
      profiles as never,
      roles as never,
      userRoles as never,
      sessions as never,
      dataSource as never,
      jwt as never,
    );
  });

  it('rejects blocked users during login', async () => {
    users.findOne.mockResolvedValue({
      id: 'user-1',
      status: UserStatus.BLOCKED,
    });

    await expect(service.login('user@example.com', 'password', {}))
      .rejects.toThrow('Invalid credentials.');
  });

  it('rotates refresh tokens and revokes the previous session', async () => {
    const oldSession = {
      id: 'session-1',
      userId: 'user-1',
      refreshTokenHash: 'old-hash',
      revokedAt: null,
      expiresAt: new Date(Date.now() + 60_000),
      userAgent: 'test-agent',
      lastUsedAt: null,
    };

    sessions.findOne.mockResolvedValue(oldSession);
    users.findOneBy.mockResolvedValue({
      id: 'user-1',
      status: UserStatus.ACTIVE,
    });
    userRoles.find.mockResolvedValue([{ role: { code: 'consumer' } }]);

    const result = await service.refresh('old-refresh-token');

    expect(oldSession.revokedAt).toBeInstanceOf(Date);
    expect(sessions.save).toHaveBeenCalledTimes(2);
    expect(result.data.accessToken).toBe('access-token');
    expect(result.data.refreshToken).toEqual(expect.any(String));
    expect(result.data.refreshToken).not.toBe('old-refresh-token');
  });
});
