import { pool, query } from '../config/db.js';
import { AppError } from '../utils/appError.js';
import {
  formatDateShortId,
  formatTimeId,
  generateProductCode,
} from '../utils/inventoryHelper.js';
import { resolveProductByIdentifier } from './productService.js';

export async function recordStockIn({
  productId,
  quantity,
  entryDate = null,
  expiryDate = null,
  hasNoExpiry = false,
  note = '',
}) {
  const cleanQty = Number(quantity);
  if (!Number.isInteger(cleanQty) || cleanQty <= 0) {
    throw new AppError('Jumlah masuk harus berupa angka positif.', 400);
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const productRow = await resolveProductByIdentifier(productId, client);
    if (!productRow) throw new AppError('Barang tidak ditemukan.', 404);

    await client.query(`SELECT id_barang FROM barang WHERE id_barang = $1 FOR UPDATE`, [productRow.id_barang]);
    const finalExpiry = hasNoExpiry || !expiryDate ? null : expiryDate;
    const finalEntryDate = entryDate ? new Date(entryDate) : new Date();

    const batchRes = await client.query(
      `INSERT INTO barang_masuk (id_barang, jumlah_masuk, sisa_stok, tanggal_masuk, tanggal_kedaluwarsa, catatan) VALUES ($1, $2, $2, $3, $4, $5) RETURNING id_masuk`,
      [productRow.id_barang, cleanQty, finalEntryDate, finalExpiry, note?.trim() || '']
    );

    const updatedRes = await client.query(
      `UPDATE barang SET jumlah_stok = jumlah_stok + $1, updated_at = NOW() WHERE id_barang = $2 RETURNING jumlah_stok`,
      [cleanQty, productRow.id_barang]
    );

    await client.query('COMMIT');
    return {
      batchId: batchRes.rows[0].id_masuk,
      productId: productRow.kode_barang || generateProductCode(productRow.id_barang),
      productName: productRow.nama_barang,
      quantity: cleanQty,
      unit: productRow.satuan,
      endingStock: Number(updatedRes.rows[0].jumlah_stok),
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function getTodayStockIn() {
  const rows = await query(
    `SELECT bm.id_masuk, bm.jumlah_masuk, bm.tanggal_masuk, bm.tanggal_kedaluwarsa, b.kode_barang, b.id_barang, b.nama_barang, b.satuan
     FROM barang_masuk bm JOIN barang b ON b.id_barang = bm.id_barang
     WHERE bm.tanggal_masuk::date = CURRENT_DATE ORDER BY bm.tanggal_masuk DESC, bm.id_masuk DESC LIMIT 20`
  );

  return rows.map((r) => ({
    id: `IN-${r.id_masuk}`,
    productId: r.kode_barang || generateProductCode(r.id_barang),
    name: r.nama_barang,
    subtitle: `+${r.jumlah_masuk} ${r.satuan}${r.tanggal_kedaluwarsa ? ` · exp. ${formatDateShortId(r.tanggal_kedaluwarsa)}` : ''}`,
    time: formatTimeId(r.tanggal_masuk),
  }));
}
