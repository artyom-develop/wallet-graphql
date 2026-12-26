import assert from 'node:assert/strict';
import { test } from 'node:test';

const endpoint = `http://127.0.0.1:${process.env.WALLET_PORT ?? 3000}/graphql`;
const query = `
  query Wallet($name: String!) {
    user(name: $name) {
      name
      accounts { id currency balance available }
    }
  }
`;

async function request(query, variables) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(5000),
  });
  assert.equal(response.status, 200);
  const { data, errors } = await response.json();
  assert.equal(errors, undefined, JSON.stringify(errors));
  return data;
}

async function user(name) {
  const data = await request(query, { name });
  return data.user;
}

test('one query can return different projections of two users', async () => {
  const data = await request(`{
    ping
    payer: user(name: "Alice") { name }
    recipient: user(name: "Alice Jr") { accounts { id available } }
  }`);
  assert.deepEqual(data, {
    ping: 'pong',
    payer: { name: 'Alice' },
    recipient: { accounts: [{ id: 1001, available: 999.99 }] },
  });
});

test('Alice keeps separate USD balances and an unused GBP account', async () => {
  assert.deepEqual(await user('Alice'), {
    name: 'Alice',
    accounts: [
      { id: 101, currency: 'USD', balance: 5723.68, available: 5423.68 },
      { id: 102, currency: 'USD', balance: 501.23, available: 301.23 },
      { id: 103, currency: 'EUR', balance: 972.62, available: 972.62 },
      { id: 104, currency: 'GBP', balance: 0, available: 0 },
    ],
  });
});

test('Bob has open holds in two currencies and a reversed refund', async () => {
  assert.deepEqual((await user('Bob')).accounts, [
    { id: 201, currency: 'USD', balance: 620.57, available: 560.57 },
    { id: 202, currency: 'EUR', balance: 309.4, available: 309.4 },
    { id: 203, currency: 'EUR', balance: 150, available: 116.67 },
  ]);
});

test('Charlie gets no credit for a pending deposit', async () => {
  assert.deepEqual((await user('Charlie')).accounts, [
    { id: 301, currency: 'USD', balance: 1047.23, available: 1047.23 },
    { id: 302, currency: 'GBP', balance: 0, available: 0 },
  ]);
});

test('name matching is exact and case sensitive', async () => {
  assert.deepEqual(await user('alice'), {
    name: 'alice',
    accounts: [{ id: 401, currency: 'USD', balance: 139.99, available: 139.99 }],
  });
  assert.equal(await user('Ali'), null);
});

test('a user without accounts is distinct from an unknown user', async () => {
  assert.deepEqual(await user('Dave'), { name: 'Dave', accounts: [] });
  assert.equal(await user('Nobody'), null);
});
