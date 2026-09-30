import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as argon2 from 'argon2';
import { createHash, randomBytes } from 'node:crypto';
import { DataSource, Repository } from 'typeorm';
import { ProfileEntity } from '../database/entities/profile.entity';
import { RoleCode, RoleEntity } from '../database/entities/role.entity';
import { UserRoleEntity } from '../database/entities/user-role.entity';
import { UserEntity, UserStatus } from '../database/entities/user.entity';
import { UserSessionEntity } from '../database/entities/user-session.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    @InjectRepository(ProfileEntity) private readonly profiles: Repository<ProfileEntity>,
    @InjectRepository(RoleEntity) private readonly roles: Repository<RoleEntity>,
    @InjectRepository(UserRoleEntity) private readonly userRoles: Repository<UserRoleEntity>,
    @InjectRepository(UserSessionEntity) private readonly sessions: Repository<UserSessionEntity>,
    private readonly dataSource: DataSource,
    private readonly jwt: JwtService,
  ) {}

  async register(email: string, password: string, phone?: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await this.users.findOne({
      where: phone ? [{ email: normalizedEmail }, { phone }] : [{ email: normalizedEmail }],
    });
    if (existing) throw new ConflictException('Unable to create account with the supplied credentials.');

    return this.dataSource.transaction(async (manager) => {
      const userRepository = manager.getRepository(UserEntity);
      const profileRepository = manager.getRepository(ProfileEntity);
      const roleRepository = manager.getRepository(RoleEntity);
      const userRoleRepository = manager.getRepository(UserRoleEntity);

      const user = await userRepository.save(userRepository.create({
        email: normalizedEmail,
        phone: phone ?? null,
        passwordHash: await argon2.hash(password, { type: argon2.argon2id }),
        status: UserStatus.PENDING,
      }));

      await profileRepository.save(profileRepository.create({ userId: user.id }));
      const role = await roleRepository.findOneByOrFail({ code: RoleCode.CONSUMER });
      await userRoleRepository.save(userRoleRepository.create({ userId: user.id, roleId: role.id }));

      return { data: { id: user.id, email: user.email, status: user.status } };
    });
  }

  async login(email: string, password: string, context: { ip?: string; userAgent?: string | null }) {
    const user = await this.users.findOne({ where: { email: email.trim().toLowerCase() } });
    if (!user || user.status === UserStatus.BLOCKED || user.status === UserStatus.DELETED) {
      throw new UnauthorizedException('Invalid credentials.');
    }
    if (!(await argon2.verify(user.passwordHash, password))) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    const roles = await this.userRoles.find({ where: { userId: user.id }, relations: { role: true } });
    const roleCodes = roles.map((item) => item.role.code);
    const accessToken = await this.issueAccessToken(user.id, roleCodes);
    const refreshToken = randomBytes(48).toString('base64url');

    await this.sessions.save(this.sessions.create({
      userId: user.id,
      refreshTokenHash: this.hashToken(refreshToken),
      ipAddress: context.ip ?? null,
      userAgent: context.userAgent ?? null,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
    }));

    user.lastLoginAt = new Date();
    if (user.status === UserStatus.PENDING) user.status = UserStatus.ACTIVE;
    await this.users.save(user);

    return { data: { accessToken, refreshToken, user: { id: user.id, email: user.email, roles: roleCodes } } };
  }

  async refresh(refreshToken: string) {
    const session = await this.sessions.findOne({ where: { refreshTokenHash: this.hashToken(refreshToken) } });
    if (!session || session.revokedAt || session.expiresAt <= new Date()) {
      throw new UnauthorizedException('Invalid refresh token.');
    }

    const user = await this.users.findOneBy({ id: session.userId });
    if (!user || user.status === UserStatus.BLOCKED || user.status === UserStatus.DELETED) {
      throw new UnauthorizedException('Invalid refresh token.');
    }

    const roles = await this.userRoles.find({ where: { userId: user.id }, relations: { role: true } });
    const roleCodes = roles.map((item) => item.role.code);
    session.revokedAt = new Date();
    session.lastUsedAt = new Date();
    await this.sessions.save(session);

    const nextRefreshToken = randomBytes(48).toString('base64url');
    await this.sessions.save(this.sessions.create({
      userId: user.id,
      refreshTokenHash: this.hashToken(nextRefreshToken),
      ipAddress: null,
      userAgent: session.userAgent,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
      lastUsedAt: new Date(),
    }));

    return {
      data: {
        accessToken: await this.issueAccessToken(user.id, roleCodes),
        refreshToken: nextRefreshToken,
      },
    };
  }

  async logout(refreshToken: string) {
    const session = await this.sessions.findOne({ where: { refreshTokenHash: this.hashToken(refreshToken) } });
    if (session && !session.revokedAt) {
      session.revokedAt = new Date();
      await this.sessions.save(session);
    }
    return { data: { success: true } };
  }

  private issueAccessToken(userId: string, roles: RoleCode[]) {
    const secret = process.env.JWT_ACCESS_SECRET;
    if (!secret) throw new Error('JWT_ACCESS_SECRET is not configured.');
    return this.jwt.signAsync({ sub: userId, roles }, {
      secret,
      expiresIn: (process.env.JWT_ACCESS_EXPIRES_IN ?? '15m') as JwtSignOptions['expiresIn'],
    });
  }

  private hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }
}
