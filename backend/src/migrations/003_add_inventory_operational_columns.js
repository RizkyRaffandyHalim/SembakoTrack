export const migration003Name = '003_add_inventory_operational_columns';

export async function up(client) {
  await client.query(`
    ALTER TABLE barang
      ADD COLUMN IF NOT EXISTS kode_barang VARCHAR(30) UNIQUE,
      ADD COLUMN IF NOT EXISTS satuan VARCHAR(30) NOT NULL DEFAULT 'pcs';
  `);

  await client.query(`
    ALTER TABLE barang_masuk
      ADD COLUMN IF NOT EXISTS sisa_stok INTEGER NOT NULL DEFAULT 0 CHECK (sisa_stok >= 0),
      ADD COLUMN IF NOT EXISTS catatan TEXT NOT NULL DEFAULT '';
  `);

  await client.query(`
    ALTER TABLE barang_keluar
      ADD COLUMN IF NOT EXISTS id_masuk INTEGER NULL REFERENCES barang_masuk(id_masuk)
        ON UPDATE CASCADE
        ON DELETE SET NULL,
      ADD COLUMN IF NOT EXISTS alasan VARCHAR(30) NOT NULL DEFAULT 'Terjual',
      ADD COLUMN IF NOT EXISTS catatan TEXT NOT NULL DEFAULT '';
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS notifications (
      id SERIAL PRIMARY KEY,
      type VARCHAR(20) NOT NULL DEFAULT 'info',
      title VARCHAR(200) NOT NULL,
      detail VARCHAR(255) NOT NULL DEFAULT '',
      unread BOOLEAN NOT NULL DEFAULT TRUE,
      target_product_id INTEGER NULL REFERENCES barang(id_barang) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}
