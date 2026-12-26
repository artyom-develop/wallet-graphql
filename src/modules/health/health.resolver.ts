import { Query, Resolver } from '@nestjs/graphql';
import { PrismaService } from '../../core/services/prisma/prisma.service.js';

@Resolver()
export class HealthResolver {
  constructor(private readonly prisma: PrismaService) {}

  @Query(() => String)
  async ping(): Promise<string> {
    await this.prisma.ping();
    return 'pong';
  }
}
