import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service.js';
import type { User } from './user.model.js';

@Injectable()
export class WalletService {
  constructor(private readonly prisma: PrismaService) {}

  async findUser(name: string): Promise<User | null> {
    const [user] = await this.prisma.$queryRaw<User[]>`
      WITH owner AS (
        SELECT id, name
        FROM users
        WHERE name = ${name}
        ORDER BY id
        LIMIT 1
      ), totals AS (
        SELECT a.id, a.currency,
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
        FROM accounts a
        JOIN owner ON owner.id = a.user_id
        LEFT JOIN transactions t ON t.account_to = a.id OR t.account_from = a.id
        GROUP BY a.id
      )
      SELECT name, COALESCE((
        SELECT json_agg(json_build_object(
          'id', id,
          'currency', currency,
          'balance', balance,
          'available', balance - held
        ) ORDER BY id)
        FROM totals
      ), '[]') AS accounts
      FROM owner
    `;
    return user ?? null;
  }
}
