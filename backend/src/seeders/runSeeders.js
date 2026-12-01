import { pool } from '../config/db.js';
import { seedAuth } from './seedAuth.js';
import { seedInventory } from './seedInventory.js';

async function runSeeders() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    await seedAuth(client);
    await seedInventory(client);
    await client.query('COMMIT');
    console.log('Seeder PostgreSQL berhasil dijalankan (akun & data inventory awal).');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Gagal menjalankan seeder:', error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

runSeeders();
