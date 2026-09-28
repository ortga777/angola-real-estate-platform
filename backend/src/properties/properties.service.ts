import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PropertyStatus, PropertyEntity } from './entities/property.entity';
import { CreatePropertyDto, UpdatePropertyDto } from './dto';

@Injectable()
export class PropertiesService {
  constructor(
    @InjectRepository(PropertyEntity)
    private readonly properties: Repository<PropertyEntity>,
  ) {}

  async create(userId: string, dto: CreatePropertyDto) {
    const property = this.properties.create({
      ...dto,
      createdById: userId,
      areaSqm: dto.areaSqm === undefined ? null : String(dto.areaSqm),
      status: PropertyStatus.DRAFT,
    });
    return { data: await this.properties.save(property) };
  }

  async findOne(id: string) {
    const property = await this.properties.findOneBy({ id });
    if (!property) throw new NotFoundException('Property not found.');
    return { data: property };
  }

  async findPublic(id: string) {
    const property = await this.properties.findOneBy({ id, status: PropertyStatus.ACTIVE });
    if (!property) throw new NotFoundException('Property not found.');
    return { data: property };
  }

  async update(id: string, dto: UpdatePropertyDto) {
    const property = await this.properties.findOneBy({ id });
    if (!property) throw new NotFoundException('Property not found.');
    Object.assign(property, {
      ...dto,
      ...(dto.areaSqm !== undefined ? { areaSqm: String(dto.areaSqm) } : {}),
    });
    return { data: await this.properties.save(property) };
  }

  async archive(id: string) {
    const property = await this.properties.findOneBy({ id });
    if (!property) throw new NotFoundException('Property not found.');
    property.status = PropertyStatus.ARCHIVED;
    return { data: await this.properties.save(property) };
  }
}
