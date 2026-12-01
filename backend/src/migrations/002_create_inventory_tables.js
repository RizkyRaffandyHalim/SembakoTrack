export const migration002Name = '002_create_inventory_tables';

export async function up(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS kategori (
      id_kategori SERIAL PRIMARY KEY,
      nama_kategori VARCHAR(50) NOT NULL UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS barang (
      id_barang SERIAL PRIMARY KEY,
      id_kategori INTEGER NOT NULL REFERENCES kategori(id_kategori)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
      nama_barang VARCHAR(100) NOT NULL,
      jumlah_stok INTEGER NOT NULL DEFAULT 0 CHECK (jumlah_stok >= 0),
      is_aktif BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS barang_masuk (
      id_masuk SERIAL PRIMARY KEY,
      id_barang INTEGER NOT NULL REFERENCES barang(id_barang)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
      jumlah_masuk INTEGER NOT NULL CHECK (jumlah_masuk > 0),
      tanggal_masuk TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      tanggal_kedaluwarsa DATE NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS barang_keluar (
      id_keluar SERIAL PRIMARY KEY,
      id_barang INTEGER NOT NULL REFERENCES barang(id_barang)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
      jumlah_keluar INTEGER NOT NULL CHECK (jumlah_keluar > 0),
      tanggal_keluar TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await client.query(`
    CREATE INDEX IF NOT EXISTS idx_barang_id_kategori
      ON barang(id_kategori);
  `);

  await client.query(`
    CREATE INDEX IF NOT EXISTS idx_barang_masuk_id_barang
      ON barang_masuk(id_barang);
  `);

  await client.query(`
    CREATE INDEX IF NOT EXISTS idx_barang_masuk_fefo
      ON barang_masuk(id_barang, tanggal_kedaluwarsa);
  `);

  await client.query(`
    CREATE INDEX IF NOT EXISTS idx_barang_masuk_tanggal_masuk
      ON barang_masuk(tanggal_masuk);
  `);

  await client.query(`
    CREATE INDEX IF NOT EXISTS idx_barang_keluar_id_barang
      ON barang_keluar(id_barang);
  `);

  await client.query(`
    CREATE INDEX IF NOT EXISTS idx_barang_keluar_tanggal_keluar
      ON barang_keluar(tanggal_keluar);
  `);
}
