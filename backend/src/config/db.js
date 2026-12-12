import pg from 'pg';
import { env } from './env.js';

const { Pool } = pg;

const poolConfig = env.db.connectionString
  ? {
      connectionString: env.db.connectionString.trim(),
      ssl: env.db.ssl ? { rejectUnauthorized: false } : false,
    }
  : {
      host: env.db.host,
      port: env.db.port,
      database: env.db.name,
      user: env.db.user,
      password: String(env.db.password ?? ''),
      ssl: env.db.ssl ? { rejectUnauthorized: false } : false,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    };

export const pool = new Pool(poolConfig);

export async function query(text, params = []) {
  const result = await pool.query(text, params);
  return result.rows;
}

export async function checkDatabaseConnection() {
  const client = await pool.connect();
  try {
    await client.query('SELECT 1');
    return true;
  } finally {
    client.release();
  }
}
