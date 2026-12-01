export const migration001Name = '001_create_users_and_settings';

export async function up(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      executed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username VARCHAR(100) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      owner_name VARCHAR(150) NOT NULL,
      role_label VARCHAR(100) NOT NULL DEFAULT 'Pemilik Toko',
      initials VARCHAR(10) NOT NULL DEFAULT 'BA',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS settings (
      id SERIAL PRIMARY KEY,
      app_name VARCHAR(100) NOT NULL DEFAULT 'SembakoTrack',
      store_name VARCHAR(150) NOT NULL DEFAULT 'Toko Bapak Affan',
      owner_name VARCHAR(150) NOT NULL DEFAULT 'Bapak Affan',
      address TEXT NOT NULL DEFAULT '',
      near_expiry_days INTEGER NOT NULL DEFAULT 30,
      show_dashboard_warning BOOLEAN NOT NULL DEFAULT TRUE,
      mark_no_expiry_items BOOLEAN NOT NULL DEFAULT TRUE,
      pick_nearest_batch_first BOOLEAN NOT NULL DEFAULT TRUE,
      notify_in_app BOOLEAN NOT NULL DEFAULT TRUE,
      username VARCHAR(100) NOT NULL UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}
