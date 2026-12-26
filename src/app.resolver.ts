import { Args, Query, Resolver } from '@nestjs/graphql';
import { PrismaService } from './prisma/prisma.service.js';
import { Account, User } from './user.model.js';
import { WalletService } from './wallet.service.js';

@Resolver()
export class AppResolver {
  constructor(
    private readonly wallet: WalletService,
    private readonly prisma: PrismaService,
  ) {}

  @Query(() => User, { nullable: true })
  async user(@Args('name') name: string): Promise<User | null> {
    const user = await this.wallet.findUser(name);
    if (!user) return null;
    return {
      name: user.name,
      accounts: user.accounts.map((account) => new Account(account)),
    };
  }

  @Query(() => String)
  async ping(): Promise<string> {
    await this.prisma.$queryRaw`SELECT 1`;
    return 'pong';
  }
}
