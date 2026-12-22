# Decisions

Why this project is built the way it is, in the owner's own words. Each
`<!-- OWNER: ... -->` block is for you to replace with your answer.

## Money type

Chosen: `amount` is `Float` / `DOUBLE PRECISION`. => BigInt better

In my opinion, the best approach is the amount in cents => bigInt

## Primary keys and seed data

Chosen: `SERIAL` ids. i prepare UUID (UUIDv7 / UUIDv4) or GENERATED ALWAYS AS IDENTITY
need to run next scripts
SELECT setval(
pg_get_serial_sequence('public.transactions', 'id'),
COALESCE((SELECT MAX(id) FROM public.transactions), 0) + 1,
false
);

## Balance and available

Chosen:

there is no information about the HELD transaction, so developers can make mistakes (ambiguous behavior)

## Monthly stats

Chosen: _not decided yet_

<!-- Store date in UTC -->

## Mutations and concurrency

Chosen: _not decided yet_

Use transactions SQL or prisma.$transaction

## Nested data in GraphQL

Chosen: _not decided yet_

if you want to get part of data like Acc => good to use Prisma with many queries,
for complete data it is better to use a stored procedure or sql (one query to the bd instead of many)

## Database initialization

Chosen: _not decided yet_

one instance block other i updated compose.yaml

## Dockerfile

Chosen: _not decided yet_

Final image contains the entire node:alpine base plus a verbatim copy of your entire local project directory (node_modules, src/, dist/, .git/, .env), because there is no .dockerignore or multi-stage build.
Image Size: ~550 MB – 950 MB
Start Time: ~2.5 – 4.5 seconds (plus a 10-second delay on shutdown because npm run start:prod wraps node and blocks SIGTERM).

## Template conventions

Chosen:

i dont use AI (your requirments), so i skiped this folder

## What I delegated

Chosen:

I did everything myself (your requirments), for the generation files I used - "nest g res"
