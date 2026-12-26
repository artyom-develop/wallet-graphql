import { Args, Query, Resolver } from '@nestjs/graphql';
import { WalletService } from '../wallet/wallet.service.js';
import { User } from './user.model.js';

@Resolver(() => User)
export class UserResolver {
  constructor(private readonly wallet: WalletService) {}

  @Query(() => User, { nullable: true })
  async user(@Args('name') name: string): Promise<User | null> {
    const wallet = await this.wallet.findByUserName(name);
    return wallet ? new User(wallet) : null;
  }
}
