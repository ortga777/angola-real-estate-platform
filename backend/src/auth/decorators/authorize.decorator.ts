import { SetMetadata } from '@nestjs/common';
import { ResourceName } from '../authorization.types';

export const AUTHORIZATION_KEY = 'auth:authorization';

export interface AuthorizationMetadata {
  resource: ResourceName;
  action: string;
  idParam?: string;
}

export const Authorize = (
  resource: ResourceName,
  action: string,
  idParam = 'id',
) => SetMetadata(AUTHORIZATION_KEY, { resource, action, idParam } satisfies AuthorizationMetadata);
