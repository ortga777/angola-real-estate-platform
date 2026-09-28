import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPropertyLocation1710000003000 implements MigrationInterface {
  name = 'AddPropertyLocation1710000003000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "properties" ADD COLUMN "address_line" varchar(255)');
    await queryRunner.query('ALTER TABLE "properties" ADD COLUMN "neighborhood" varchar(120)');
    await queryRunner.query('ALTER TABLE "properties" ADD COLUMN "municipality" varchar(120)');
    await queryRunner.query('ALTER TABLE "properties" ADD COLUMN "province" varchar(120)');
    await queryRunner.query('ALTER TABLE "properties" ADD COLUMN "country_code" char(2) NOT NULL DEFAULT \'AO\'');
    await queryRunner.query('ALTER TABLE "properties" ADD COLUMN "location" geography(Point,4326)');
    await queryRunner.query('CREATE INDEX "IDX_properties_location_gist" ON "properties" USING GIST ("location")');
    await queryRunner.query('CREATE INDEX "IDX_properties_province" ON "properties" ("province")');
    await queryRunner.query('CREATE INDEX "IDX_properties_municipality" ON "properties" ("municipality")');
    await queryRunner.query('CREATE INDEX "IDX_properties_neighborhood" ON "properties" ("neighborhood")');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX "IDX_properties_neighborhood"');
    await queryRunner.query('DROP INDEX "IDX_properties_municipality"');
    await queryRunner.query('DROP INDEX "IDX_properties_province"');
    await queryRunner.query('DROP INDEX "IDX_properties_location_gist"');
    await queryRunner.query('ALTER TABLE "properties" DROP COLUMN "location", DROP COLUMN "country_code", DROP COLUMN "province", DROP COLUMN "municipality", DROP COLUMN "neighborhood", DROP COLUMN "address_line"');
  }
}