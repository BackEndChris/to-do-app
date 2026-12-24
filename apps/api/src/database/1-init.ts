import type { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1798000000000 implements MigrationInterface {
  async up(db: QueryRunner): Promise<void> {
    await db.query(`
      CREATE TABLE tasks (
        id serial PRIMARY KEY,
        title text NOT NULL,
        note text NOT NULL DEFAULT '',
        due_date date NOT NULL,
        completed_on date,
        created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE TABLE reminders (
        id serial PRIMARY KEY,
        title text NOT NULL,
        date date NOT NULL,
        repeat text NOT NULL DEFAULT 'none' CHECK (repeat IN ('none', 'monthly', 'yearly')),
        lead_days int NOT NULL DEFAULT 0
      );
      CREATE TABLE notes (
        id serial PRIMARY KEY,
        title text NOT NULL DEFAULT '',
        body text NOT NULL DEFAULT '',
        updated_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE TABLE settings (
        id int PRIMARY KEY CHECK (id = 1),
        after_sleep boolean NOT NULL,
        after_startup boolean NOT NULL,
        interval_enabled boolean NOT NULL,
        interval_hours int NOT NULL,
        start_with_windows boolean NOT NULL
      );
      INSERT INTO settings VALUES (1, true, true, false, 3, false);
    `);
  }

  async down(db: QueryRunner): Promise<void> {
    await db.query('DROP TABLE tasks, reminders, notes, settings');
  }
}
