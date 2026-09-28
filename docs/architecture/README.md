# Architecture

## Runtime

Client applications communicate with the versioned REST API.

```text
Mobile / Web / Admin
        |
      HTTPS
        |
   NestJS API
        |
  Modular domains
   /    |     \
Postgres Redis OpenSearch
   |      |
PostGIS  BullMQ
```

## Architectural rules

1. PostgreSQL is the source of truth.
2. OpenSearch is a derived search index.
3. Redis is infrastructure, never the authoritative datastore.
4. Domain modules own their business rules.
5. Authorization is checked at both role and resource level.
6. Critical mutations are auditable.
7. External integrations are isolated behind infrastructure adapters.
8. Database changes are versioned migrations.
9. Public APIs are versioned under `/api/v1`.
10. Modules must remain independently testable.

## Initial modules

- auth
- users
- profiles
- roles
- professionals
- companies
- properties
- listings
- locations
- media
- search
- favorites
- saved-searches
- leads
- clients
- visits
- conversations
- messages
- notifications
- verification
- reports
- payments
- subscriptions
- analytics
- audit
- security
- health
