# Angola Real Estate Platform

> **Production-grade PropTech SaaS for Angola and the broader African market.**

A professional real-estate SaaS platform designed to bring property discovery, intermediation, rental workflows, property operations, communication and trusted digital processes into one scalable product.

This repository is **not an MVP**. The target is a production-ready platform that reaches public launch only after automated testing, security verification, performance testing, staging validation and real-world user testing.

## Product vision

The platform is being built as a **multi-sided real-estate operating platform**, not a simple property-listing website.

It is designed to serve:

- Property seekers and tenants
- Property owners and landlords
- Independent real-estate professionals
- Real-estate agencies and teams
- Platform administrators and operations teams

The long-term product model connects the complete property journey:

```text
Discover
   ↓
Search
   ↓
Explore
   ↓
Evaluate
   ↓
Save
   ↓
Contact
   ↓
Qualify
   ↓
Schedule
   ↓
Visit
   ↓
Negotiate
   ↓
Lease / Transaction
   ↓
Manage
   ↓
Renew / Close
```

The platform will progressively connect these stages without forcing the product into a single-purpose marketplace model.

## Product domains

### 1. Identity & Access

- Registration and authentication
- Sessions and refresh tokens
- Profiles
- Roles and permissions
- Resource-level authorization
- Verification workflows
- Security events and audit trails

### 2. Property Management

- Property records
- Property types
- Locations and geospatial data
- Units where applicable
- Media and documents
- Property ownership/management relationships
- Property lifecycle states

### 3. Listings & Marketplace

- Listing creation and editing
- Publication workflow
- Availability
- Pricing
- Media
- Location-aware discovery
- Search and filtering
- Saved properties
- Leads and enquiries

### 4. Discovery & Search

- PostGIS-powered geographic queries
- OpenSearch-powered discovery
- Structured filters
- Distance-based search
- Relevance and ranking infrastructure
- Search-ready domain model

### 5. Intermediation

- Leads
- Contact workflows
- Visit scheduling
- Agent/agency involvement
- Qualification
- Negotiation workflow
- Activity history

### 6. Rental & Property Operations

The platform is designed to evolve beyond discovery into operational workflows such as:

- Applications
- Lease lifecycle
- Tenant/owner relationships
- Rent schedules
- Maintenance
- Inspections
- Documents
- Notifications
- Portfolio operations

These capabilities are introduced only when their domain model, security, testing and operational requirements are properly implemented.

### 7. Organizations & SaaS

The platform is intended to support professional organizations and teams:

- Agencies
- Property managers
- Team members
- Role-based access
- Organization-level data isolation
- Operational dashboards
- Future subscription and plan capabilities

### 8. Administration

- Platform administration
- User moderation
- Listing moderation
- Verification operations
- Security/audit visibility
- Operational metrics
- System configuration

## Architecture

The current architectural direction is a **modular monolith with a clear evolution path**, allowing the product to remain coherent while individual workloads can later be separated when scale or operational requirements justify it.

### Core stack

- **Backend:** NestJS + TypeScript
- **Database:** PostgreSQL + PostGIS
- **Cache / queues:** Redis + BullMQ
- **Search:** OpenSearch
- **Storage:** S3-compatible object storage
- **API:** REST + OpenAPI
- **Web:** production web application
- **Mobile:** Flutter or React Native
- **Infrastructure:** containerized environments with automated CI/CD

### Architectural principles

- PostgreSQL is the source of truth
- Domain boundaries are explicit
- Security is designed into every domain
- Authorization is enforced server-side
- API contracts are versioned
- Business workflows use explicit state transitions
- Important changes are auditable
- Background work is handled asynchronously where appropriate
- Search indexes are derived data, never the primary source of truth
- Documentation evolves with implementation

## Production quality bar

A feature is not considered complete merely because it works locally.

Before production, the platform must pass appropriate levels of:

1. Unit testing
2. Integration testing
3. End-to-end testing
4. API contract testing
5. Database/migration validation
6. Security testing
7. Authorization testing
8. Performance and load testing
9. Failure/recovery testing
10. Staging validation
11. Real-user testing
12. Regression testing

Application security requirements will be treated as testable engineering requirements, following an established standard such as OWASP ASVS 5.0.0 where applicable. citeturn0search1

## Engineering workflow

```text
Issue / Requirement
        ↓
Domain & architecture review
        ↓
Implementation branch
        ↓
Automated tests
        ↓
Code review
        ↓
CI
        ↓
Pull Request
        ↓
Staging validation
        ↓
Real-world testing
        ↓
Regression testing
        ↓
Production approval
```

The `main` branch is treated as the stable integration line.

## Documentation policy

The repository documentation is part of the product.

Whenever architecture, behavior, APIs, workflows, infrastructure or product scope changes, the corresponding documentation must be updated.

Important documentation will live under `docs/`, including:

- Product vision
- Architecture
- Domain model
- API conventions
- Security
- Testing strategy
- Deployment
- Operations
- Roadmap
- Production readiness

## Current state

The repository already contains a meaningful backend foundation around authentication, authorization, users, properties, listings, database migrations, geospatial search and supporting infrastructure.

The current objective is to **evolve and harden that foundation into the complete production platform**, rather than replacing it with a throwaway MVP.

Implementation status is tracked separately from product vision. Planned functionality must not be represented as implemented functionality.

## Roadmap

### Phase 0 — Foundation & stabilization
- Establish authoritative product/domain documentation
- Make CI reliable
- Fix existing test/build issues
- Validate database migrations
- Seed required system roles
- Establish security baseline
- Establish development/staging/production configuration
- Define production readiness gates

### Phase 1 — Core platform
- Identity
- Profiles
- Roles and permissions
- Properties
- Listings
- Media
- Search
- Saved properties
- Leads
- Visits
- Notifications

### Phase 2 — Professional operations
- Organizations
- Agencies
- Teams
- Property portfolios
- Management workflows
- Documents
- Operational dashboards
- Audit and moderation tooling

### Phase 3 — Rental lifecycle
- Applications
- Lease workflows
- Tenant/owner operations
- Recurring rent workflows
- Maintenance
- Inspections
- Renewals
- Closure

### Phase 4 — SaaS platform
- Plans
- Entitlements
- Usage limits
- Billing integration
- Organization subscriptions
- Analytics
- Advanced automation

### Phase 5 — Scale & ecosystem
- Advanced search and recommendations
- External integrations
- Partner ecosystem
- Advanced reporting
- Mobile applications
- Service decomposition where justified by measurable requirements

## Status

**Product direction:** Production-grade SaaS  
**Development stage:** Foundation and stabilization — CI green, migration validation and system-role seeding in progress  
**Public launch:** Not yet approved  
**Production readiness:** Must be demonstrated through testing and validation

## License

MIT
