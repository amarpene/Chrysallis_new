import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateInitialTables1699999999999 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Enable UUID extension if not already enabled
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    // Create missions table if it doesn't exist
    const missionsTableExists = await queryRunner.hasTable('missions');
    if (!missionsTableExists) {
      await queryRunner.createTable(
        new Table({
          name: 'missions',
          columns: [
            {
              name: 'id',
              type: 'uuid',
              isPrimary: true,
              generationStrategy: 'uuid',
              default: 'uuid_generate_v4()',
            },
            { name: 'title', type: 'varchar', length: '255' },
            { name: 'status', type: 'varchar', length: '50', default: "'planned'" },
            { name: 'agent_referent', type: 'varchar', length: '255' },
            { name: 'start_date', type: 'date', isNullable: true },
            { name: 'end_date', type: 'date', isNullable: true },
            { name: 'created_at', type: 'timestamp', default: 'now()' },
            { name: 'updated_at', type: 'timestamp', default: 'now()' },
          ],
        }),
        true,
      );
    }

    // Add check constraint for mission status if it doesn't exist
    const missionStatusCheckExists = await queryRunner.hasTable('missions')
      .then(() => queryRunner.query(`
        SELECT 1
        FROM information_schema.check_constraints
        WHERE constraint_name = 'missions_status_check'
      `))
      .then(res => res.length > 0);

    if (!missionStatusCheckExists) {
      await queryRunner.query(`
        ALTER TABLE "missions"
        ADD CONSTRAINT "missions_status_check"
        CHECK (status IN ('planned', 'in_progress', 'completed', 'cancelled'))
      `);
    }

    // Create mission_details table if it doesn't exist
    const missionDetailsTableExists = await queryRunner.hasTable('mission_details');
    if (!missionDetailsTableExists) {
      await queryRunner.createTable(
        new Table({
          name: 'mission_details',
          columns: [
            { name: 'id', type: 'uuid', isPrimary: true, generationStrategy: 'uuid', default: 'uuid_generate_v4()' },
            { name: 'description', type: 'text' },
            { name: 'status', type: 'varchar', length: '50', default: "'planned'" },
            { name: 'agent_assignee', type: 'varchar', length: '255' },
            { name: 'location', type: 'varchar', length: '255', isNullable: true },
            { name: 'start_date', type: 'date', isNullable: true },
            { name: 'end_date', type: 'date', isNullable: true },
            { name: 'mission_id', type: 'uuid' },
            { name: 'created_at', type: 'timestamp', default: 'now()' },
            { name: 'updated_at', type: 'timestamp', default: 'now()' },
          ],
        }),
        true,
      );
    }

    // Add check constraint for mission_details status if not exists
    const missionDetailsStatusCheckExists = await queryRunner.query(`
      SELECT 1
      FROM information_schema.check_constraints
      WHERE constraint_name = 'mission_details_status_check'
    `);

    if (!missionDetailsStatusCheckExists.length) {
      await queryRunner.query(`
        ALTER TABLE "mission_details"
        ADD CONSTRAINT "mission_details_status_check"
        CHECK (status IN ('planned', 'in_progress', 'completed', 'cancelled'))
      `);
    }

    // Create mission_reports table if it doesn't exist
    const missionReportsTableExists = await queryRunner.hasTable('mission_reports');
    if (!missionReportsTableExists) {
      await queryRunner.createTable(
        new Table({
          name: 'mission_reports',
          columns: [
            { name: 'id', type: 'uuid', isPrimary: true, generationStrategy: 'uuid', default: 'uuid_generate_v4()' },
            { name: 'details', type: 'text' },
            { name: 'agent_writer', type: 'varchar', length: '255' },
            { name: 'created_at', type: 'timestamp', default: 'now()' },
            { name: 'updated_at', type: 'timestamp', default: 'now()' },
          ],
        }),
        true,
      );
    }

    // Create foreign key for mission_details if it doesn't exist
    const missionDetailsTable = await queryRunner.getTable('mission_details');
    if (
      missionDetailsTable &&
      !missionDetailsTable.foreignKeys.some(fk => fk.columnNames.includes('mission_id'))
    ) {
      await queryRunner.createForeignKey(
        'mission_details',
        new TableForeignKey({
          columnNames: ['mission_id'],
          referencedColumnNames: ['id'],
          referencedTableName: 'missions',
          onDelete: 'CASCADE',
        }),
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign key if exists
    const missionDetailsTable = await queryRunner.getTable('mission_details');
    if (missionDetailsTable) {
      const foreignKey = missionDetailsTable.foreignKeys.find(fk =>
        fk.columnNames.includes('mission_id'),
      );
      if (foreignKey) {
        await queryRunner.dropForeignKey('mission_details', foreignKey);
      }
    }

    // Drop check constraints
    await queryRunner.query(`
      ALTER TABLE "mission_details" DROP CONSTRAINT IF EXISTS "mission_details_status_check"
    `);
    await queryRunner.query(`
      ALTER TABLE "missions" DROP CONSTRAINT IF EXISTS "missions_status_check"
    `);

    // Drop tables
    await queryRunner.dropTable('mission_reports', true);
    await queryRunner.dropTable('mission_details', true);
    await queryRunner.dropTable('missions', true);
  }
}
