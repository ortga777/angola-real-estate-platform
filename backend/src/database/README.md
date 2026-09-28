# Database

PostgreSQL + PostGIS is the authoritative persistence layer.

Planned structure:

```text
database/
├── migrations/
├── seeds/
└── database.module.ts
```

Rules:

- migrations are immutable after deployment;
- production schema changes are migration-driven;
- UUID identifiers are used for domain entities;
- timestamps are stored in UTC;
- geospatial property data uses PostGIS;
- critical operations must preserve transactional integrity.
