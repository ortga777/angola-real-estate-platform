# Common

Shared infrastructure belongs here only when it is genuinely cross-domain.

Examples:

- decorators
- guards
- interceptors
- filters
- pipes
- shared DTO primitives
- request context
- error contracts
- pagination utilities

Avoid placing business logic here. Domain behavior belongs to its module.