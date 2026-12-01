import { pool } from '../config/db.js';

async function clearDummyAndLogs() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    await client.query(`
      TRUNCATE TABLE
        barang_keluar,
        barang_masuk,
        barang,
        notifications
      RESTART IDENTITY CASCADE;
    `);
    await client.query('COMMIT');

    const { rows } = await client.query(`
      SELECT
        (SELECT COUNT(*)::int FROM kategori) AS kategori,
        (SELECT COUNT(*)::int FROM barang) AS barang,
        (SELECT COUNT(*)::int FROM barang_masuk) AS barang_masuk,
        (SELECT COUNT(*)::int FROM barang_keluar) AS barang_keluar,
        (SELECT COUNT(*)::int FROM notifications) AS notifications,
        (SELECT COUNT(*)::int FROM users) AS users,
        (SELECT COUNT(*)::int FROM settings) AS settings
    `);

    console.log('Data dummy & log lama berhasil dihapus:', rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Gagal membersihkan data:', error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

clearDummyAndLogs();
