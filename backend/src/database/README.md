# Database

PostgreSQL + PostGIS is the authoritative persistence layer.

## Current foundation

The identity layer contains:

- users
- profiles
- roles
- user_roles
- user_sessions

## Migration policy

Production schema changes are migration-driven.

Never enable TypeORM `synchronize` in production.

Migration flow:

```text
Entity design
   ↓
Migration
   ↓
Review
   ↓
Test database
   ↓
Deploy
```

The initial migration enables:

- `pgcrypto` for UUID generation
- `postgis` for future geospatial property data

## Security

Refresh tokens are represented by hashes in `user_sessions`. Raw refresh tokens must never be persisted.

Passwords are not stored in this layer as plaintext; the authentication service will persist Argon2id password hashes.

## Next database layers

After identity:

1. companies and memberships
2. properties and ownership
3. listings
4. locations and PostGIS indexes
5. media
6. leads and visits
7. conversations and messages
8. verification, reports and audit
9. payments and subscriptions
