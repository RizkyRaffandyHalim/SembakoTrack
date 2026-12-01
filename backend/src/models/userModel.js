import { query } from '../config/db.js';

export async function findUserByUsername(username) {
  const rows = await query(
    `
      SELECT id, username, password_hash, owner_name, role_label, initials
      FROM users
      WHERE username = $1
      LIMIT 1
    `,
    [username]
  );
  return rows[0] || null;
}

export async function findUserById(id) {
  const rows = await query(
    `
      SELECT id, username, owner_name, role_label, initials
      FROM users
      WHERE id = $1
      LIMIT 1
    `,
    [id]
  );
  return rows[0] || null;
}

export async function getStoreProfileByUsername(username) {
  const rows = await query(
    `
      SELECT app_name, store_name, owner_name
      FROM settings
      WHERE username = $1
      LIMIT 1
    `,
    [username]
  );

  if (rows[0]) {
    return rows[0];
  }

  const fallbackRows = await query(
    `
      SELECT app_name, store_name, owner_name
      FROM settings
      ORDER BY id ASC
      LIMIT 1
    `
  );
  return fallbackRows[0] || null;
}
