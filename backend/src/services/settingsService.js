import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';
import { AppError } from '../utils/appError.js';

function mapSettingsRow(row) {
  return {
    appName: row.app_name,
    storeName: row.store_name,
    ownerName: row.owner_name,
    address: row.address || '',
    nearExpiryDays: Number(row.near_expiry_days) || 30,
    showDashboardWarning: Boolean(row.show_dashboard_warning),
    markNoExpiryItems: Boolean(row.mark_no_expiry_items),
    pickNearestBatchFirst: Boolean(row.pick_nearest_batch_first),
    notifyInApp: Boolean(row.notify_in_app),
    username: row.username,
  };
}

export async function getSettings(username) {
  let rows = await query(
    `SELECT * FROM settings WHERE username = $1 LIMIT 1`,
    [username]
  );

  if (!rows.length) {
    rows = await query(`SELECT * FROM settings ORDER BY id ASC LIMIT 1`);
  }

  if (!rows.length) {
    throw new AppError('Pengaturan toko tidak ditemukan.', 404);
  }

  return mapSettingsRow(rows[0]);
}

export async function updateSettings(currentUsername, payload) {
  const existing = await getSettings(currentUsername);

  const nextStoreName = payload.storeName ?? existing.storeName;
  const nextOwnerName = payload.ownerName ?? existing.ownerName;
  const nextAddress = payload.address ?? existing.address;
  const nextNearExpiryDays = payload.nearExpiryDays ?? existing.nearExpiryDays;
  const nextShowDashboardWarning =
    payload.showDashboardWarning ?? existing.showDashboardWarning;
  const nextMarkNoExpiryItems =
    payload.markNoExpiryItems ?? existing.markNoExpiryItems;
  const nextPickNearestBatchFirst =
    payload.pickNearestBatchFirst ?? existing.pickNearestBatchFirst;
  const nextNotifyInApp = payload.notifyInApp ?? existing.notifyInApp;

  const updatedRows = await query(
    `
      UPDATE settings
      SET
        store_name = $1,
        owner_name = $2,
        address = $3,
        near_expiry_days = $4,
        show_dashboard_warning = $5,
        mark_no_expiry_items = $6,
        pick_nearest_batch_first = $7,
        notify_in_app = $8,
        updated_at = NOW()
      WHERE username = $9
      RETURNING *
    `,
    [
      nextStoreName,
      nextOwnerName,
      nextAddress,
      Number(nextNearExpiryDays),
      nextShowDashboardWarning,
      nextMarkNoExpiryItems,
      nextPickNearestBatchFirst,
      nextNotifyInApp,
      existing.username,
    ]
  );

  await query(
    `UPDATE users SET owner_name = $1, updated_at = NOW() WHERE username = $2`,
    [nextOwnerName, existing.username]
  );

  return mapSettingsRow(updatedRows[0]);
}

export async function updatePassword(userId, { currentPassword, newPassword }) {
  const rows = await query(
    `SELECT id, password_hash FROM users WHERE id = $1 LIMIT 1`,
    [userId]
  );

  if (!rows.length) {
    throw new AppError('Akun pengguna tidak ditemukan.', 404);
  }

  const isValid = await bcrypt.compare(currentPassword, rows[0].password_hash);
  if (!isValid) {
    throw new AppError('Kata sandi saat ini tidak sesuai.', 400);
  }

  const nextHash = await bcrypt.hash(newPassword, 10);
  await query(
    `UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2`,
    [nextHash, userId]
  );

  return { message: 'Kata sandi berhasil diperbarui.' };
}
