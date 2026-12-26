import type { Prisma } from '../../../generated/prisma/client.js';

export interface AccountBalance {
  id: number;
  currency: string;
  balance: Prisma.Decimal;
  available: Prisma.Decimal;
}

export interface UserWallet {
  name: string;
  accounts: AccountBalance[];
}
