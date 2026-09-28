import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { DatabaseModule } from './database/database.module';
import { HealthModule } from './health/health.module';
import { PropertiesModule } from './properties/properties.module';
import { UsersModule } from './users/users.module';
import { ListingsModule } from './listings/listings.module';
import { PropertySearchModule } from './search/property-search.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true }),
    DatabaseModule,
    AuthModule,
    PropertiesModule,
    UsersModule,
    ListingsModule,
    PropertySearchModule,
    HealthModule,
  ],
})
export class AppModule {}
