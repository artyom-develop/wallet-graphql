import { Field, ObjectType } from '@nestjs/graphql';
import { Account } from '../wallet/account.model.js';
import type { UserWallet } from '../wallet/wallet.types.js';

@ObjectType()
export class User {
  @Field()
  readonly name: string;

  @Field(() => [Account])
  readonly accounts: Account[];

  constructor(wallet: UserWallet) {
    this.name = wallet.name;
    this.accounts = wallet.accounts.map((account) => new Account(account));
  }
}
