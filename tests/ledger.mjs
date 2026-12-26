import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Prisma } from '../dist/generated/prisma/client.js';
import { PrismaService } from '../dist/src/core/services/prisma/prisma.service.js';
import { Account } from '../dist/src/modules/wallet/account.model.js';
import { WalletService } from '../dist/src/modules/wallet/wallet.service.js';

test('partial capture and failure both release the original hold', async (t) => {
  const prisma = new PrismaService();
  t.after(() => prisma.$disconnect());

  await prisma.$transaction(async (tx) => {
    // Temporary tables shadow the seed tables on this connection only.
    await tx.$executeRaw`CREATE TEMP TABLE users (LIKE public.users) ON COMMIT DROP`;
    await tx.$executeRaw`CREATE TEMP TABLE accounts (LIKE public.accounts INCLUDING INDEXES) ON COMMIT DROP`;
    await tx.$executeRaw`CREATE TEMP TABLE transactions (LIKE public.transactions) ON COMMIT DROP`;
    await tx.$executeRaw`INSERT INTO pg_temp.users (id, name) VALUES (1, 'Sam')`;
    await tx.$executeRaw`INSERT INTO pg_temp.accounts (id, user_id, currency) VALUES (1, 1, 'USD')`;

    const wallet = new WalletService(tx);
    async function read() {
      const user = await wallet.findByUserName('Sam');
      return new Account(user.accounts[0]);
    }

    await tx.$executeRaw`
      INSERT INTO pg_temp.transactions (id, account_from, account_to, amount, status, created_at)
      VALUES (1, NULL, 1, 0.10, 'COMPLETED', now()),
             (2, NULL, 1, 0.20, 'COMPLETED', now()),
             (3, 1, NULL, 0.29, 'HELD', now())
    `;
    const pending = await read();
    assert.equal(pending.balance, 0.3);
    assert.equal(pending.available, 0.01);

    await tx.$executeRaw`
      INSERT INTO pg_temp.transactions (id, account_from, amount, status, parent_id, created_at)
      VALUES (4, 1, 0.19, 'COMPLETED', 3, now())
    `;
    const settled = await read();
    assert.equal(settled.balance, 0.11);
    assert.equal(settled.available, 0.11);

    await tx.$executeRaw`
      INSERT INTO pg_temp.transactions (id, account_from, amount, status, parent_id, created_at)
      VALUES (5, 1, 0.07, 'HELD', NULL, now()),
             (6, 1, 0.07, 'FAILED', 5, now())
    `;
    const released = await read();
    assert.equal(released.balance, 0.11);
    assert.equal(released.available, 0.11);
  });
});

test('a balance that loses a cent in JSON fails explicitly', () => {
  const account = new Account({
    id: 1,
    currency: 'USD',
    balance: new Prisma.Decimal('99999999999999999.99'),
    available: new Prisma.Decimal('99999999999999999.98'),
  });
  const error = { extensions: { code: 'AMOUNT_OUT_OF_RANGE' } };
  assert.throws(() => account.balance, error);
  assert.throws(() => account.available, error);
});
