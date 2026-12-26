import { Module } from '@nestjs/common';
import { PrismaModule } from '../../core/services/prisma/prisma.module.js';
import { HealthResolver } from './health.resolver.js';

@Module({
  imports: [PrismaModule],
  providers: [HealthResolver],
})
export class HealthModule {}
