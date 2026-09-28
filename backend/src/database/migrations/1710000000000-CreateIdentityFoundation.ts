import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateIdentityFoundation1710000000000 implements MigrationInterface {
  name = 'CreateIdentityFoundation1710000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS "pgcrypto"');
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS "postgis"');

    await queryRunner.query(`
      CREATE TYPE "user_status_enum" AS ENUM (
        'pending', 'active', 'suspended', 'blocked', 'deleted'
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "email" varchar(320) NOT NULL,
        "phone" varchar(32),
        "password_hash" text NOT NULL,
        "status" "user_status_enum" NOT NULL DEFAULT 'pending',
        "email_verified_at" timestamptz,
        "phone_verified_at" timestamptz,
        "last_login_at" timestamptz,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        "deleted_at" timestamptz,
        CONSTRAINT "pk_users_id" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query('CREATE UNIQUE INDEX "uq_users_email" ON "users" ("email")');
    await queryRunner.query('CREATE UNIQUE INDEX "uq_users_phone" ON "users" ("phone") WHERE "phone" IS NOT NULL');
    await queryRunner.query('CREATE INDEX "idx_users_status" ON "users" ("status")');

    await queryRunner.query(`
      CREATE TABLE "profiles" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "user_id" uuid NOT NULL,
        "first_name" varchar(120) NOT NULL,
        "last_name" varchar(120) NOT NULL,
        "display_name" varchar(180),
        "avatar_url" text,
        "bio" text,
        "country_code" varchar(2) NOT NULL DEFAULT 'AO',
        "city" varchar(120),
        "locale" varchar(10) NOT NULL DEFAULT 'pt-AO',
        "timezone" varchar(64) NOT NULL DEFAULT 'Africa/Luanda',
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "pk_profiles_id" PRIMARY KEY ("id"),
        CONSTRAINT "uq_profiles_user_id" UNIQUE ("user_id"),
        CONSTRAINT "fk_profiles_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "roles" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "code" varchar(50) NOT NULL,
        "name" varchar(120) NOT NULL,
        CONSTRAINT "pk_roles_id" PRIMARY KEY ("id"),
        CONSTRAINT "uq_roles_code" UNIQUE ("code")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "user_roles" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "user_id" uuid NOT NULL,
        "role_id" uuid NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "pk_user_roles_id" PRIMARY KEY ("id"),
        CONSTRAINT "uq_user_roles_user_role" UNIQUE ("user_id", "role_id"),
        CONSTRAINT "fk_user_roles_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE,
        CONSTRAINT "fk_user_roles_role" FOREIGN KEY ("role_id") REFERENCES "roles" ("id") ON DELETE RESTRICT
      )
    `);

    await queryRunner.query('CREATE INDEX "idx_user_roles_user_id" ON "user_roles" ("user_id")');
    await queryRunner.query('CREATE INDEX "idx_user_roles_role_id" ON "user_roles" ("role_id")');

    await queryRunner.query(`
      CREATE TABLE "user_sessions" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "user_id" uuid NOT NULL,
        "refresh_token_hash" text NOT NULL,
        "device_id" varchar(255),
        "ip_address" inet,
        "user_agent" text,
        "expires_at" timestamptz NOT NULL,
        "revoked_at" timestamptz,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "last_used_at" timestamptz,
        CONSTRAINT "pk_user_sessions_id" PRIMARY KEY ("id"),
        CONSTRAINT "fk_user_sessions_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query('CREATE INDEX "idx_user_sessions_user_id" ON "user_sessions" ("user_id")');
    await queryRunner.query('CREATE INDEX "idx_user_sessions_expires_at" ON "user_sessions" ("expires_at")');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS "user_sessions"');
    await queryRunner.query('DROP TABLE IF EXISTS "user_roles"');
    await queryRunner.query('DROP TABLE IF EXISTS "roles"');
    await queryRunner.query('DROP TABLE IF EXISTS "profiles"');
    await queryRunner.query('DROP TABLE IF EXISTS "users"');
    await queryRunner.query('DROP TYPE IF EXISTS "user_status_enum"');
  }
}