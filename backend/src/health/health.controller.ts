import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  getHealth() {
    return {
      status: 'ok',
      service: 'angola-real-estate-backend',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('live')
  getLiveness() {
    return { status: 'ok' };
  }
}