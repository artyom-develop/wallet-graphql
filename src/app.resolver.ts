import { Args, Query, Resolver } from '@nestjs/graphql';
import { User } from './user.model.js';
import { WalletService } from './wallet.service.js';

@Resolver()
export class AppResolver {
  constructor(private readonly wallet: WalletService) {}

  @Query(() => User, { nullable: true })
  user(@Args('name') name: string): Promise<User | null> {
    return this.wallet.findUser(name);
  }

  @Query(() => String)
  ping(): string {
    return 'pong';
  }
}
