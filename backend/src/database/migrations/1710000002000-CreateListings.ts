import { MigrationInterface, QueryRunner } from 'typeorm';
export class CreateListings1710000002000 implements MigrationInterface {
  name = 'CreateListings1710000002000';
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TYPE "public"."listings_listing_type_enum" AS ENUM('sale', 'rent')`);
    await queryRunner.query(`CREATE TYPE "public"."listings_status_enum" AS ENUM('draft', 'published', 'paused', 'expired', 'closed')`);
    await queryRunner.query(`CREATE TYPE "public"."listings_currency_enum" AS ENUM('AOA', 'USD', 'EUR')`);
    await queryRunner.query(`CREATE TYPE "public"."listings_rental_period_enum" AS ENUM('month', 'year', 'day')`);
    await queryRunner.query(`CREATE TABLE "listings" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "property_id" uuid NOT NULL, "created_by_id" uuid NOT NULL, "listing_type" "public"."listings_listing_type_enum" NOT NULL, "status" "public"."listings_status_enum" NOT NULL DEFAULT 'draft', "price" numeric(18,2) NOT NULL, "currency" "public"."listings_currency_enum" NOT NULL DEFAULT 'AOA', "rental_period" "public"."listings_rental_period_enum", "title" varchar(180) NOT NULL, "description" text, "published_at" timestamptz, "expires_at" timestamptz, "created_at" timestamptz NOT NULL DEFAULT now(), "updated_at" timestamptz NOT NULL DEFAULT now(), CONSTRAINT "PK_listings" PRIMARY KEY ("id"), CONSTRAINT "FK_listings_property" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE RESTRICT, CONSTRAINT "FK_listings_creator" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT, CONSTRAINT "CK_listings_price_non_negative" CHECK ("price" >= 0), CONSTRAINT "CK_listings_rental_period" CHECK (("listing_type" = 'rent' AND "rental_period" IS NOT NULL) OR ("listing_type" = 'sale' AND "rental_period" IS NULL)), CONSTRAINT "CK_listings_expiry_after_publish" CHECK ("expires_at" IS NULL OR "published_at" IS NULL OR "expires_at" > "published_at"))`);
    await queryRunner.query(`CREATE INDEX "IDX_listings_property_id" ON "listings" ("property_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_listings_status" ON "listings" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_listings_listing_type" ON "listings" ("listing_type")`);
    await queryRunner.query(`CREATE INDEX "IDX_listings_published_at" ON "listings" ("published_at")`);
  }
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "listings"`);
    await queryRunner.query(`DROP TYPE "public"."listings_rental_period_enum"`);
    await queryRunner.query(`DROP TYPE "public"."listings_currency_enum"`);
    await queryRunner.query(`DROP TYPE "public"."listings_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."listings_listing_type_enum"`);
  }
}
