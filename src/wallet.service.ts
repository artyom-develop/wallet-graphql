import { Injectable } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from './prisma/prisma.service.js';

export interface AccountBalance {
  id: number;
  currency: string;
  balance: Prisma.Decimal;
  available: Prisma.Decimal;
}

type WalletRow = { name: string } & (AccountBalance | { id: null });

@Injectable()
export class WalletService {
  constructor(private readonly prisma: PrismaService) {}

  async findUser(name: string) {
    const rows = await this.prisma.$queryRaw<WalletRow[]>`
      WITH owner AS (
        SELECT id, name
        FROM users
        WHERE name = ${name}
        ORDER BY id
        LIMIT 1
      ), totals AS (
        SELECT owner.name, a.id, a.currency,
          COALESCE(SUM(t.amount) FILTER (
            WHERE t.status = 'COMPLETED' AND t.account_to = a.id
          ), 0) - COALESCE(SUM(t.amount) FILTER (
            WHERE t.status = 'COMPLETED' AND t.account_from = a.id
          ), 0) AS balance,
          COALESCE(SUM(t.amount) FILTER (
            WHERE t.status = 'HELD' AND t.account_from = a.id
              AND NOT EXISTS (
                SELECT 1 FROM transactions child
                WHERE child.parent_id = t.id
                  AND child.status IN ('COMPLETED', 'FAILED')
              )
          ), 0) AS held
        FROM owner
        LEFT JOIN accounts a ON a.user_id = owner.id
        LEFT JOIN transactions t ON t.account_to = a.id OR t.account_from = a.id
        GROUP BY owner.name, a.id
      )
      SELECT name, id, currency, balance, balance - held AS available
      FROM totals
      ORDER BY id
    `;

    if (!rows.length) return null;
    const accounts = rows.filter((row) => row.id !== null);
    return { name: rows[0].name, accounts };
  }
}
