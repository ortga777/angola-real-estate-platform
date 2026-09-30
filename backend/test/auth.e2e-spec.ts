import { ValidationPipe, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import helmet from 'helmet';
import { AppModule } from '../src/app.module';
import * as request from 'supertest';

describe('API authentication (e2e)', () => {
  let app: INestApplication;
  const email = `e2e-${Date.now()}@example.test`;
  const password = 'E2E-test-password-2026!';

  beforeAll(async () => {
    process.env.JWT_ACCESS_SECRET = 'ci-only-jwt-secret-change-me-32-bytes-minimum';

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.use(helmet());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('exposes the liveness endpoint', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/health/live')
      .expect(200)
      .expect(({ body }) => {
        expect(body).toEqual({ status: 'ok' });
      });
  });

  it('registers a consumer account atomically', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email, password })
      .expect(201)
      .expect(({ body }) => {
        expect(body.data.email).toBe(email);
        expect(body.data.status).toBe('pending');
        expect(body.data.id).toEqual(expect.any(String));
      });
  });

  it('rejects duplicate registration', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email, password })
      .expect(409);
  });

  it('logs in and issues access and refresh tokens', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(201)
      .expect(({ body }) => {
        expect(body.data.accessToken).toEqual(expect.any(String));
        expect(body.data.refreshToken).toEqual(expect.any(String));
        expect(body.data.user.email).toBe(email);
        expect(body.data.user.roles).toContain('consumer');
      });
  });

  it('rejects protected admin access without authentication', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/admin-check')
      .expect(401);
  });

  it('rejects consumer access to the admin endpoint', async () => {
    const login = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/v1/auth/admin-check')
      .set('Authorization', `Bearer ${login.body.data.accessToken}`)
      .expect(403);
  });

  it('rotates the refresh token and revokes the previous session', async () => {
    const login = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(201);

    const oldRefreshToken = login.body.data.refreshToken as string;

    const refresh = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: oldRefreshToken })
      .expect(201);

    expect(refresh.body.data.accessToken).toEqual(expect.any(String));
    expect(refresh.body.data.refreshToken).toEqual(expect.any(String));
    expect(refresh.body.data.refreshToken).not.toBe(oldRefreshToken);

    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: oldRefreshToken })
      .expect(401);
  });

  it('logs out and revokes the active refresh token', async () => {
    const login = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(201);

    const refreshToken = login.body.data.refreshToken as string;

    await request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .send({ refreshToken })
      .expect(201)
      .expect(({ body }) => {
        expect(body).toEqual({ data: { success: true } });
      });

    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .send({ refreshToken })
      .expect(401);
  });
});
