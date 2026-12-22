Wallet
======

Backend for a wallet: NestJS + Prisma + GraphQL + Docker.

The full task description is provided separately. You are responsible for
everything in your final repository, including what came with this template.

Before submitting, answer every `<!-- OWNER: ... -->` block in
[`DECISIONS.md`](DECISIONS.md) yourself, in your own words.

## Getting started

```bash
make up     # docker compose up (database + app replicas behind nginx)
make down   # stop and remove containers and volumes
```

Respponses:
Alice:
{
"data": {
"balance": {
"name": "Alice",
"accounts": [
{
"available": true,
"balanceText": "$6,173.01",
"balance": 617301,
"currency": "USD",
"transactions": 33,
"id": 101
},
{
"available": true,
"balanceText": "$601.23",
"balance": 60123,
"currency": "USD",
"transactions": 7,
"id": 102
},
{
"available": true,
"balanceText": "€972.62",
"balance": 97262,
"currency": "EUR",
"transactions": 8,
"id": 103
},
{
"available": false,
"balanceText": "£0.00",
"balance": 0,
"currency": "GBP",
"transactions": 0,
"id": 104
}
],
"available": "1. USD: $6,173.01 / 2. USD: $601.23 / 3. EUR: €972.62 / 4. GBP: £0.00 / ",
"transactions": 48,
"monthlyStats": [
{
"account": 101,
"month": "12.2025",
"income": 250010,
"expense": 0,
"count": 1
},
{
"account": 102,
"month": "12.2025",
"income": 0,
"expense": 0,
"count": 0
},
{
"account": 103,
"month": "12.2025",
"income": 0,
"expense": 0,
"count": 0
},
{
"account": 104,
"month": "12.2025",
"income": 0,
"expense": 0,
"count": 0
},
{
"account": 101,
"month": "1.2026",
"income": 255040,
"expense": 229133,
"count": 9
},
{
"account": 102,
"month": "1.2026",
"income": 200000,
"expense": 0,
"count": 2
},
{
"account": 103,
"month": "1.2026",
"income": 0,
"expense": 0,
"count": 0
},
{
"account": 104,
"month": "1.2026",
"income": 0,
"expense": 0,
"count": 0
},
{
"account": 101,
"month": "2.2026",
"income": 12554,
"expense": 123233,
"count": 10
},
{
"account": 102,
"month": "2.2026",
"income": 123,
"expense": 0,
"count": 1
},
{
"account": 103,
"month": "2.2026",
"income": 101200,
"expense": 5997,
"count": 4
},
{
"account": 104,
"month": "2.2026",
"income": 0,
"expense": 0,
"count": 0
},
{
"account": 101,
"month": "3.2026",
"income": 460010,
"expense": 46950,
"count": 10
},
{
"account": 102,
"month": "3.2026",
"income": 0,
"expense": 100000,
"count": 2
},
{
"account": 103,
"month": "3.2026",
"income": 2069,
"expense": 10,
"count": 3
},
{
"account": 104,
"month": "3.2026",
"income": 0,
"expense": 0,
"count": 0
},
{
"account": 101,
"month": "4.2026",
"income": 40000,
"expense": 0,
"count": 2
},
{
"account": 102,
"month": "4.2026",
"income": 0,
"expense": 40000,
"count": 2
},
{
"account": 103,
"month": "4.2026",
"income": 0,
"expense": 0,
"count": 1
},
{
"account": 104,
"month": "4.2026",
"income": 0,
"expense": 0,
"count": 0
},
{
"account": 101,
"month": "12.2026",
"income": 0,
"expense": 997,
"count": 1
},
{
"account": 102,
"month": "12.2026",
"income": 0,
"expense": 0,
"count": 0
},
{
"account": 103,
"month": "12.2026",
"income": 0,
"expense": 0,
"count": 0
},
{
"account": 104,
"month": "12.2026",
"income": 0,
"expense": 0,
"count": 0
}
]
}
}
}

---

bob:
{
"data": {
"balance": {
"name": "Bob",
"accounts": [
{
"available": true,
"balanceText": "$560.57",
"balance": 56057,
"currency": "USD",
"transactions": 15,
"id": 201
},
{
"available": true,
"balanceText": "€159.40",
"balance": 15940,
"currency": "EUR",
"transactions": 7,
"id": 202
},
{
"available": true,
"balanceText": "€266.67",
"balance": 26667,
"currency": "EUR",
"transactions": 6,
"id": 203
}
],
"available": "1. USD: $560.57 / 2. EUR: €159.40 / 3. EUR: €266.67 / ",
"transactions": 28,
"monthlyStats": [
{
"account": 201,
"month": "1.2026",
"income": 180000,
"expense": 25000,
"count": 2
},
{
"account": 202,
"month": "1.2026",
"income": 0,
"expense": 0,
"count": 0
},
{
"account": 203,
"month": "1.2026",
"income": 0,
"expense": 0,
"count": 0
},
{
"account": 201,
"month": "2.2026",
"income": 12500,
"expense": 57525,
"count": 4
},
{
"account": 202,
"month": "2.2026",
"income": 46000,
"expense": 40000,
"count": 3
},
{
"account": 203,
"month": "2.2026",
"income": 40000,
"expense": 0,
"count": 2
},
{
"account": 201,
"month": "3.2026",
"income": 1000,
"expense": 54918,
"count": 7
},
{
"account": 202,
"month": "3.2026",
"income": 10010,
"expense": 70,
"count": 4
},
{
"account": 203,
"month": "3.2026",
"income": 0,
"expense": 13333,
"count": 4
},
{
"account": 201,
"month": "4.2026",
"income": 40000,
"expense": 40000,
"count": 2
},
{
"account": 202,
"month": "4.2026",
"income": 0,
"expense": 0,
"count": 0
},
{
"account": 203,
"month": "4.2026",
"income": 0,
"expense": 0,
"count": 0
}
]
}
}
}

---

Charlie
{
"data": {
"balance": {
"name": "Charlie",
"accounts": [
{
"available": true,
"balanceText": "$927.23",
"balance": 92723,
"currency": "USD",
"transactions": 8,
"id": 301
},
{
"available": true,
"balanceText": "£300.00",
"balance": 30000,
"currency": "GBP",
"transactions": 2,
"id": 302
}
],
"available": "1. USD: $927.23 / 2. GBP: £300.00 / ",
"transactions": 10,
"monthlyStats": [
{
"account": 301,
"month": "1.2026",
"income": 125000,
"expense": 7777,
"count": 3
},
{
"account": 302,
"month": "1.2026",
"income": 0,
"expense": 0,
"count": 0
},
{
"account": 301,
"month": "2.2026",
"income": 0,
"expense": 36500,
"count": 3
},
{
"account": 302,
"month": "2.2026",
"income": 0,
"expense": 0,
"count": 0
},
{
"account": 301,
"month": "3.2026",
"income": 12000,
"expense": 0,
"count": 2
},
{
"account": 302,
"month": "3.2026",
"income": 30000,
"expense": 0,
"count": 2
}
]
}
}
}
