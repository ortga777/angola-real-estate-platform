import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePropertyAuthorizationFoundation1710000001000 implements MigrationInterface {
  name = 'CreatePropertyAuthorizationFoundation1710000001000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE "property_type_enum" AS ENUM (
        'house', 'apartment', 'land', 'commercial', 'office', 'industrial', 'other'
      )
    `);
    await queryRunner.query(`
      CREATE TYPE "property_status_enum" AS ENUM ('draft', 'active', 'archived')
    `);
    await queryRunner.query(`
      CREATE TABLE "properties" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "created_by_id" uuid NOT NULL,
        "type" "property_type_enum" NOT NULL,
        "status" "property_status_enum" NOT NULL DEFAULT 'draft',
        "title" character varying(180) NOT NULL,
        "description" text,
        "area_sqm" numeric(14,2),
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_properties_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_properties_created_by" FOREIGN KEY ("created_by_id")
          REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_properties_created_by_id" ON "properties" ("created_by_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_properties_status" ON "properties" ("status")`);

    await queryRunner.query(`
      CREATE TABLE "property_owners" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "property_id" uuid NOT NULL,
        "user_id" uuid NOT NULL,
        "ownership_percent" numeric(5,2) NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_property_owners_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_property_owners_property_user" UNIQUE ("property_id", "user_id"),
        CONSTRAINT "CK_property_owners_percent" CHECK ("ownership_percent" > 0 AND "ownership_percent" <= 100),
        CONSTRAINT "FK_property_owners_property" FOREIGN KEY ("property_id")
          REFERENCES "properties"("id") ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT "FK_property_owners_user" FOREIGN KEY ("user_id")
          REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_property_owners_property_id" ON "property_owners" ("property_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_property_owners_user_id" ON "property_owners" ("user_id")`);

    await queryRunner.query(`
      CREATE TABLE "property_agents" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "property_id" uuid NOT NULL,
        "user_id" uuid NOT NULL,
        "is_primary" boolean NOT NULL DEFAULT false,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_property_agents_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_property_agents_property_user" UNIQUE ("property_id", "user_id"),
        CONSTRAINT "FK_property_agents_property" FOREIGN KEY ("property_id")
          REFERENCES "properties"("id") ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT "FK_property_agents_user" FOREIGN KEY ("user_id")
          REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_property_agents_property_id" ON "property_agents" ("property_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_property_agents_user_id" ON "property_agents" ("user_id")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "property_agents"`);
    await queryRunner.query(`DROP TABLE "property_owners"`);
    await queryRunner.query(`DROP TABLE "properties"`);
    await queryRunner.query(`DROP TYPE "property_status_enum"`);
    await queryRunner.query(`DROP TYPE "property_type_enum"`);
  }
}
