# Wallet

```sh
docker compose up
```

Open [GraphQL](http://127.0.0.1:3000/graphql) once nginx is healthy.
Compose runs the migrations and loads the sample data before starting the replicas
behind nginx. Set `WALLET_PORT` to change the host port.
The API is bound to localhost. It has no authentication and uses sample data.

`make up` rebuilds the images before starting the stack. Both replicas reload
changes in `src/`. Use `make logs` to follow their output.

Run `npm test` from the host with Node.js 24 while the stack is up. The HTTP tests
use the seeded database and need no local packages. `docker compose down` keeps the data.

To check the database and amount conversions without changing the sample data, run
`docker compose exec app node --test tests/ledger.mjs`.

## Query

```graphql
query {
  user(name: "Alice") {
    name
    accounts { id currency balance available }
  }
}
```

Names are case-sensitive. If more than one user matches, the lowest ID wins.
An unknown name returns `null`. The accounts list is ordered by ID and can be empty.

- `balance` is the sum of completed credits minus completed debits.
- `available` subtracts open outgoing holds from the balance. Pending credits cannot be spent.

A completed or failed child closes the entire hold. For example, transaction 23
reserves 80 USD and transaction 24 settles 64.50 USD, releasing the other 15.50 USD.
PostgreSQL computes both amounts in one statement using exact decimal arithmetic.
The API returns numbers. If converting a decimal to GraphQL `Float` would change
the amount in the JSON response, the field raises `AMOUNT_OUT_OF_RANGE`.

## Responses

### Alice

```json
{
  "data": {
    "user": {
      "name": "Alice",
      "accounts": [
        { "id": 101, "currency": "USD", "balance": 5723.68, "available": 5423.68 },
        { "id": 102, "currency": "USD", "balance": 501.23, "available": 301.23 },
        { "id": 103, "currency": "EUR", "balance": 972.62, "available": 972.62 },
        { "id": 104, "currency": "GBP", "balance": 0, "available": 0 }
      ]
    }
  }
}
```

### Bob

```json
{
  "data": {
    "user": {
      "name": "Bob",
      "accounts": [
        { "id": 201, "currency": "USD", "balance": 620.57, "available": 560.57 },
        { "id": 202, "currency": "EUR", "balance": 309.4, "available": 309.4 },
        { "id": 203, "currency": "EUR", "balance": 150, "available": 116.67 }
      ]
    }
  }
}
```

### Charlie

```json
{
  "data": {
    "user": {
      "name": "Charlie",
      "accounts": [
        { "id": 301, "currency": "USD", "balance": 1047.23, "available": 1047.23 },
        { "id": 302, "currency": "GBP", "balance": 0, "available": 0 }
      ]
    }
  }
}
```
