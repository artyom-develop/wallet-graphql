import { Field, Float, Int, ObjectType } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';
import type { Prisma } from '../generated/prisma/client.js';
import type { AccountBalance } from './wallet.service.js';

function toFloat(amount: Prisma.Decimal): number {
  const value = amount.toNumber();
  if (!Number.isFinite(value) || !amount.equals(String(value))) {
    throw new GraphQLError('Amount cannot be represented without rounding.', {
      extensions: { code: 'AMOUNT_OUT_OF_RANGE' },
    });
  }
  return value;
}

@ObjectType()
export class Account {
  constructor(private readonly account: AccountBalance) {}

  @Field(() => Int)
  get id(): number {
    return this.account.id;
  }

  @Field(() => String)
  get currency(): string {
    return this.account.currency;
  }

  @Field(() => Float)
  get balance(): number {
    return toFloat(this.account.balance);
  }

  @Field(() => Float)
  get available(): number {
    return toFloat(this.account.available);
  }
}

@ObjectType()
export class User {
  @Field()
  name!: string;

  @Field(() => [Account])
  accounts!: Account[];
}
