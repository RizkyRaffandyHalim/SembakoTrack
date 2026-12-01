import { pool } from '../config/db.js';
import { migration001Name, up as up001 } from './001_create_users_and_settings.js';
import { migration002Name, up as up002 } from './002_create_inventory_tables.js';
import { migration003Name, up as up003 } from './003_add_inventory_operational_columns.js';

const migrations = [
  { name: migration001Name, up: up001 },
  { name: migration002Name, up: up002 },
  { name: migration003Name, up: up003 },
];

async function runMigrations() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        executed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    for (const migration of migrations) {
      const { rows } = await client.query(
        'SELECT 1 FROM schema_migrations WHERE name = $1',
        [migration.name]
      );

      if (rows.length === 0) {
        await migration.up(client);
        await client.query(
          'INSERT INTO schema_migrations (name) VALUES ($1)',
          [migration.name]
        );
        console.log(`Migrasi selesai: ${migration.name}`);
      } else {
        console.log(`Migrasi dilewati (sudah ada): ${migration.name}`);
      }
    }

    await client.query('COMMIT');
    console.log('Semua migrasi PostgreSQL berhasil dijalankan.');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Gagal menjalankan migrasi:', error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

runMigrations();
