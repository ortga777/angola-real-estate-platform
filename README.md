# Angola Real Estate Platform

Professional digital real-estate intermediation platform for Angola.

## Vision

Connect people, property owners, real-estate professionals and companies through a trusted digital infrastructure for property discovery, leads, communication, visits and intermediation.

## Product

Discover → Search → Explore → Evaluate → Save → Contact → Qualify → Schedule → Visit → Negotiate → Conclude

## Architecture

- Mobile: Flutter or React Native
- Web: production web application
- Backend: NestJS + TypeScript
- Database: PostgreSQL + PostGIS
- Cache and queues: Redis + BullMQ
- Search: OpenSearch
- Storage: S3-compatible object storage
- API: REST + OpenAPI
- Architecture: modular monolith with an evolution path to services

## Repository structure

```text
.
├── admin/
├── backend/
├── docs/
├── infrastructure/
├── mobile/
├── web/
├── .gitignore
├── LICENSE
└── README.md
```

## Development principles

- Production-oriented architecture
- Security by design
- Role-based and resource-level authorization
- PostgreSQL as the source of truth
- API versioning
- Automated testing
- Auditability
- Accessibility
- Token-first design system
- Documentation alongside implementation

## Status

Architecture and product specifications are being established before implementation.

## License

MIT
