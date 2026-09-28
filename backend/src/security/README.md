# Security

Security requirements include:

- Argon2id password hashing
- short-lived access tokens
- refresh-token rotation
- rate limiting
- RBAC
- resource-level authorization
- input validation
- secure file handling
- audit logs
- security events
- secrets outside source control
- cryptographic webhook verification
- idempotency for critical operations

Sensitive actions must produce auditable security events.