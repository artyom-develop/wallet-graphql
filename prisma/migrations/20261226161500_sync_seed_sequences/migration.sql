-- The seed inserts explicit IDs. Never rewind a sequence that is already ahead.
SELECT setval('users_id_seq', max(id)) FROM users
WHERE id >= (SELECT last_value FROM users_id_seq);

SELECT setval('accounts_id_seq', max(id)) FROM accounts
WHERE id >= (SELECT last_value FROM accounts_id_seq);

SELECT setval('transactions_id_seq', max(id)) FROM transactions
WHERE id >= (SELECT last_value FROM transactions_id_seq);
