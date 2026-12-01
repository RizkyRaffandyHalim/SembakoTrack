import { pool, query } from '../config/db.js';
import { AppError } from '../utils/appError.js';
import {
  evaluateBatchExpiry,
  formatDateShortId,
  generateProductCode,
  pickHighestUrgencyStatus,
} from '../utils/inventoryHelper.js';
import { getProductDetail } from './productDetailService.js';

export async function getNearExpirySettings(client = null) {
  const exec = client
    ? (text, params) => client.query(text, params).then((r) => r.rows)
    : query;
  const rows = await exec(
    `SELECT near_expiry_days, pick_nearest_batch_first FROM settings ORDER BY id ASC LIMIT 1`
  );
  return {
    nearExpiryDays: Number(rows[0]?.near_expiry_days) || 30,
    pickNearestBatchFirst: rows[0]?.pick_nearest_batch_first !== false,
  };
}

export async function resolveProductByIdentifier(identifier, client = null) {
  const exec = client
    ? (text, params) => client.query(text, params).then((r) => r.rows)
    : query;

  const trimmed = String(identifier || '').trim();
  const isNumeric = /^\d+$/.test(trimmed);

  const rows = await exec(
    `
      SELECT
        b.id_barang,
        b.id_kategori,
        k.nama_kategori,
        b.kode_barang,
        b.nama_barang,
        b.satuan,
        b.jumlah_stok,
        b.is_aktif,
        b.created_at,
        b.updated_at
      FROM barang b
      JOIN kategori k ON k.id_kategori = b.id_kategori
      WHERE b.is_aktif = TRUE
        AND (b.kode_barang = $1 ${isNumeric ? 'OR b.id_barang = $2' : ''})
      LIMIT 1
    `,
    isNumeric ? [trimmed, Number(trimmed)] : [trimmed]
  );

  return rows[0] || null;
}

export async function computeProductDisplayFields(productRow, nearExpiryDays) {
  const batches = await query(
    `
      SELECT id_masuk, jumlah_masuk, sisa_stok, tanggal_masuk, tanggal_kedaluwarsa
      FROM barang_masuk
      WHERE id_barang = $1 AND sisa_stok > 0
      ORDER BY tanggal_kedaluwarsa ASC NULLS LAST, tanggal_masuk ASC
    `,
    [productRow.id_barang]
  );

  const statuses = batches.map((b) =>
    evaluateBatchExpiry(b.tanggal_kedaluwarsa, nearExpiryDays).status
  );
  const status = batches.length
    ? pickHighestUrgencyStatus(statuses)
    : 'Tanpa Tanggal';

  const nearestBatchWithDate = batches.find((b) => b.tanggal_kedaluwarsa !== null);
  const expiryDate = nearestBatchWithDate
    ? formatDateShortId(nearestBatchWithDate.tanggal_kedaluwarsa)
    : 'Tidak tertera';

  const code = productRow.kode_barang || generateProductCode(productRow.id_barang);

  return {
    id: code,
    dbId: productRow.id_barang,
    code,
    name: productRow.nama_barang,
    category: productRow.nama_kategori,
    stock: Number(productRow.jumlah_stok),
    unit: productRow.satuan || 'pcs',
    expiryDate,
    status,
  };
}

export async function searchProducts(keyword = '', limit = 6) {
  const { nearExpiryDays } = await getNearExpirySettings();
  const cleanLimit = Math.min(20, Math.max(1, Number(limit) || 6));
  const q = `%${String(keyword || '').trim()}%`;

  const rows = await query(
    `
      SELECT
        b.id_barang,
        b.id_kategori,
        k.nama_kategori,
        b.kode_barang,
        b.nama_barang,
        b.satuan,
        b.jumlah_stok
      FROM barang b
      JOIN kategori k ON k.id_kategori = b.id_kategori
      WHERE b.is_aktif = TRUE
        AND (
          b.nama_barang ILIKE $1
          OR COALESCE(b.kode_barang, '') ILIKE $1
          OR k.nama_kategori ILIKE $1
        )
      ORDER BY b.nama_barang ASC
      LIMIT $2
    `,
    [q, cleanLimit]
  );

  return Promise.all(rows.map((r) => computeProductDisplayFields(r, nearExpiryDays)));
}

export async function listProducts({ category = 'Semua', status = 'Semua Status', search = '' }) {
  const { nearExpiryDays } = await getNearExpirySettings();

  const rows = await query(
    `
      SELECT
        b.id_barang,
        b.id_kategori,
        k.nama_kategori,
        b.kode_barang,
        b.nama_barang,
        b.satuan,
        b.jumlah_stok
      FROM barang b
      JOIN kategori k ON k.id_kategori = b.id_kategori
      WHERE b.is_aktif = TRUE
      ORDER BY b.id_barang ASC
    `
  );

  const enriched = await Promise.all(
    rows.map((r) => computeProductDisplayFields(r, nearExpiryDays))
  );

  const categoryMap = new Map();
  categoryMap.set('Semua', enriched.length);
  const categoriesList = await query(
    `SELECT nama_kategori FROM kategori ORDER BY id_kategori ASC`
  );
  for (const c of categoriesList) {
    categoryMap.set(c.nama_kategori, 0);
  }
  for (const item of enriched) {
    categoryMap.set(item.category, (categoryMap.get(item.category) || 0) + 1);
  }

  const categoriesCount = Array.from(categoryMap.entries()).map(([label, count]) => ({
    id: label,
    label,
    count,
  }));

  const q = String(search || '').trim().toLowerCase();
  const filtered = enriched.filter((item) => {
    const matchCategory = !category || category === 'Semua' || item.category === category;
    const matchStatus =
      !status || status === 'Semua Status' || item.status === status;
    const matchSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.code.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchCategory && matchStatus && matchSearch;
  });

  return {
    categories: categoriesList.map((c) => c.nama_kategori),
    categoriesCount,
    items: filtered,
  };
}

export async function createProduct({
  name,
  code,
  category,
  unit,
  initialStock = 0,
  expiryDate = null,
}) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const catRes = await client.query(
      `INSERT INTO kategori (nama_kategori) VALUES ($1) ON CONFLICT (nama_kategori) DO UPDATE SET nama_kategori = EXCLUDED.nama_kategori RETURNING id_kategori`,
      [category.trim()]
    );
    const categoryId = catRes.rows[0].id_kategori;
    const cleanQty = Math.max(0, Number(initialStock) || 0);

    const inserted = await client.query(
      `INSERT INTO barang (id_kategori, kode_barang, nama_barang, satuan, jumlah_stok, is_aktif) VALUES ($1, $2, $3, $4, $5, TRUE) RETURNING id_barang`,
      [categoryId, code?.trim() || null, name.trim(), unit.trim(), cleanQty]
    );
    const productId = inserted.rows[0].id_barang;

    if (!code?.trim()) {
      await client.query(`UPDATE barang SET kode_barang = $1 WHERE id_barang = $2`, [generateProductCode(productId), productId]);
    }

    if (cleanQty > 0) {
      await client.query(
        `INSERT INTO barang_masuk (id_barang, jumlah_masuk, sisa_stok, tanggal_masuk, tanggal_kedaluwarsa, catatan) VALUES ($1, $2, $2, NOW(), $3, 'Stok awal barang baru')`,
        [productId, cleanQty, expiryDate || null]
      );
    }

    await client.query('COMMIT');
    const created = await resolveProductByIdentifier(productId);
    const { nearExpiryDays } = await getNearExpirySettings();
    return computeProductDisplayFields(created, nearExpiryDays);
  } catch (error) {
    await client.query('ROLLBACK');
    if (error.code === '23505') throw new AppError('Kode barang sudah digunakan.', 409);
    throw error;
  } finally {
    client.release();
  }
}

export async function updateProduct(identifier, { name, code, category, unit }) {
  const existing = await resolveProductByIdentifier(identifier);
  if (!existing) throw new AppError('Barang tidak ditemukan.', 404);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    let categoryId = existing.id_kategori;
    if (category) {
      const catRes = await client.query(
        `INSERT INTO kategori (nama_kategori) VALUES ($1) ON CONFLICT (nama_kategori) DO UPDATE SET nama_kategori = EXCLUDED.nama_kategori RETURNING id_kategori`,
        [category.trim()]
      );
      categoryId = catRes.rows[0].id_kategori;
    }

    await client.query(
      `UPDATE barang SET id_kategori = $1, kode_barang = $2, nama_barang = $3, satuan = $4, updated_at = NOW() WHERE id_barang = $5`,
      [categoryId, code?.trim() || existing.kode_barang, name?.trim() || existing.nama_barang, unit?.trim() || existing.satuan, existing.id_barang]
    );
    await client.query('COMMIT');
    return getProductDetail(existing.id_barang);
  } catch (error) {
    await client.query('ROLLBACK');
    if (error.code === '23505') throw new AppError('Kode barang sudah digunakan.', 409);
    throw error;
  } finally {
    client.release();
  }
}

export async function archiveProduct(identifier) {
  const existing = await resolveProductByIdentifier(identifier);
  if (!existing) throw new AppError('Barang tidak ditemukan.', 404);
  await query(`UPDATE barang SET is_aktif = FALSE, updated_at = NOW() WHERE id_barang = $1`, [existing.id_barang]);
  return { message: 'Barang berhasil diarsipkan.' };
}
