import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProfileEntity } from '../database/entities/profile.entity';
import { UserEntity, UserStatus } from '../database/entities/user.entity';
import { UpdateProfileDto } from './dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly users: Repository<UserEntity>,
    @InjectRepository(ProfileEntity)
    private readonly profiles: Repository<ProfileEntity>,
  ) {}

  async getMe(userId: string) {
    const user = await this.users.findOne({
      where: { id: userId },
      select: ['id', 'email', 'phone', 'status', 'emailVerifiedAt', 'phoneVerifiedAt', 'createdAt'],
    });
    if (!user || user.status === UserStatus.DELETED) {
      throw new NotFoundException('User not found.');
    }

    const profile = await this.profiles.findOneBy({ userId });
    return {
      data: {
        user: {
          id: user.id,
          email: user.email,
          phone: user.phone,
          status: user.status,
          emailVerifiedAt: user.emailVerifiedAt,
          phoneVerifiedAt: user.phoneVerifiedAt,
          createdAt: user.createdAt,
        },
        profile,
      },
    };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const profile = await this.profiles.findOneBy({ userId });
    if (!profile) throw new NotFoundException('Profile not found.');

    Object.assign(profile, dto);
    if (dto.countryCode) profile.countryCode = dto.countryCode.toUpperCase();

    return { data: await this.profiles.save(profile) };
  }
}
