import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoleCode } from '../../database/entities/role.entity';
import { AuthorizationContext } from '../../auth/authorization.types';
import { PropertyAgentEntity } from '../entities/property-agent.entity';
import { PropertyEntity } from '../entities/property.entity';
import { PropertyOwnerEntity } from '../entities/property-owner.entity';

@Injectable()
export class PropertyPolicy {
  constructor(
    @InjectRepository(PropertyEntity)
    private readonly properties: Repository<PropertyEntity>,
    @InjectRepository(PropertyOwnerEntity)
    private readonly owners: Repository<PropertyOwnerEntity>,
    @InjectRepository(PropertyAgentEntity)
    private readonly agents: Repository<PropertyAgentEntity>,
  ) {}

  async can(
    context: AuthorizationContext,
    action: string,
    propertyId: string,
  ): Promise<boolean> {
    const property = await this.properties.findOneBy({ id: propertyId });
    if (!property) return false;

    if (context.roles.includes(RoleCode.ADMIN)) return true;
    if (action === 'read') return property.status !== 'archived';

    if (action === 'create_listing') {
      return property.createdById === context.userId ||
        (context.roles.includes(RoleCode.OWNER) && !!(await this.owners.findOneBy({ propertyId, userId: context.userId }))) ||
        (context.roles.includes(RoleCode.AGENT) && !!(await this.agents.findOneBy({ propertyId, userId: context.userId })));
    }

    if (action !== 'update' && action !== 'delete' && action !== 'publish') {
      return false;
    }

    if (context.roles.includes(RoleCode.OWNER)) {
      const ownership = await this.owners.findOneBy({
        propertyId,
        userId: context.userId,
      });
      if (ownership) return true;
    }

    if (context.roles.includes(RoleCode.AGENT)) {
      const assignment = await this.agents.findOneBy({
        propertyId,
        userId: context.userId,
      });
      if (assignment) return true;
    }

    return property.createdById === context.userId;
  }
}
