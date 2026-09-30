import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedSystemRoles1710000004000 implements MigrationInterface {
  name = 'SeedSystemRoles1710000004000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO "roles" ("code", "name")
      VALUES
        ('consumer', 'Consumer'),
        ('owner', 'Property Owner'),
        ('agent', 'Real Estate Agent'),
        ('company', 'Company'),
        ('moderator', 'Moderator'),
        ('support', 'Support'),
        ('admin', 'Administrator')
      ON CONFLICT ("code") DO NOTHING
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM "roles"
      WHERE "code" IN (
        'consumer',
        'owner',
        'agent',
        'company',
        'moderator',
        'support',
        'admin'
      )
    `);
  }
}
