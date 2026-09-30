# Production Readiness

This document defines the engineering gate for the Angola Real Estate Platform before a production release.

## Security baseline

Security verification follows OWASP ASVS 5.0.0 as the baseline for application security requirements and testing.

Initial controls:
- Authentication and password hashing with Argon2id.
- Refresh-token rotation with server-side hashed session records.
- Role and permission authorization guards.
- Resource-level authorization policies.
- DTO validation with whitelist and rejection of unknown fields.
- Helmet security headers.
- Database synchronization disabled in application runtime.
- Registration is executed as a database transaction so user, profile, and role assignment succeed or fail together.

## Release gates

A release candidate must pass:

1. TypeScript build.
2. Unit tests.
3. Integration tests.
4. End-to-end API tests.
5. Database migration verification.
6. Authentication and authorization tests.
7. Security regression tests.
8. API contract/OpenAPI verification.
9. Performance and load checks for critical flows.
10. Staging deployment and smoke tests.
11. Real-user acceptance testing.
12. Rollback and recovery verification.

## Current foundation work

- Product vision established.
- Production-oriented architecture documented.
- Backend registration made atomic with a database transaction.
- Authentication test fixtures updated for transactional behavior.
- CI remains a release gate; application changes should not be merged to `main` while required checks are failing.

## Next hardening areas

- Environment-driven CORS allowlist.
- Authentication abuse protection and rate limiting.
- Verification workflows for email/phone.
- Explicit authorization tests for every protected resource.
- Migration and database integration coverage.
- Structured audit/security events.
- Observability and operational health checks.
