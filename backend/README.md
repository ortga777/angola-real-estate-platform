# Backend

NestJS backend for the Angola Real Estate Platform.

## Local development

1. Copy `.env.example` to `.env`.
2. Start infrastructure:

```bash
docker compose up -d
```

3. Install dependencies:

```bash
npm install
```

4. Start the API:

```bash
npm run start:dev
```

Health endpoints:

- `GET /api/v1/health`
- `GET /api/v1/health/live`

The backend is intentionally starting with a small foundation. Domain modules will be introduced incrementally with database migrations, authorization policies and tests.
