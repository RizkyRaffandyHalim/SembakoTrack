import { pool, query } from '../config/db.js';
import { AppError } from '../utils/appError.js';
import {
  evaluateBatchExpiry,
  formatTimeId,
  generateProductCode,
} from '../utils/inventoryHelper.js';
import { getNearExpirySettings, resolveProductByIdentifier } from './productService.js';

export async function getProductBatches(identifier, availableOnly = true) {
  const productRow = await resolveProductByIdentifier(identifier);
  if (!productRow) throw new AppError('Barang tidak ditemukan.', 404);

  const { nearExpiryDays, pickNearestBatchFirst } = await getNearExpirySettings();
  const orderClause = pickNearestBatchFirst
    ? 'ORDER BY tanggal_kedaluwarsa ASC NULLS LAST, tanggal_masuk ASC'
    : 'ORDER BY tanggal_masuk ASC, id_masuk ASC';

  const rows = await query(
    `SELECT id_masuk, jumlah_masuk, sisa_stok, tanggal_masuk, tanggal_kedaluwarsa FROM barang_masuk WHERE id_barang = $1 ${availableOnly ? 'AND sisa_stok > 0' : ''} ${orderClause}`,
    [productRow.id_barang]
  );

  const batches = rows.map((b, idx) => {
    const evalInfo = evaluateBatchExpiry(b.tanggal_kedaluwarsa, nearExpiryDays);
    return {
      id: b.id_masuk,
      title: `Batch #${idx + 1}`,
      meta: `${b.sisa_stok} ${productRow.satuan} · exp. ${evalInfo.formattedExpiry}`,
      quantity: Number(b.sisa_stok),
      expiryDate: evalInfo.formattedExpiry,
      status: evalInfo.status,
      isPriority: idx === 0,
    };
  });

  return { priorityLabel: batches[0]?.title || '', batches };
}

export async function recordStockOut({
  productId,
  batchId = null,
  quantity,
  reason = 'Terjual',
  exitDate = null,
  note = '',
}) {
  const cleanQty = Number(quantity);
  if (!Number.isInteger(cleanQty) || cleanQty <= 0) {
    throw new AppError('Jumlah keluar harus berupa angka positif.', 400);
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const productRow = await resolveProductByIdentifier(productId, client);
    if (!productRow) throw new AppError('Barang tidak ditemukan.', 404);

    const locked = await client.query(`SELECT id_barang, jumlah_stok FROM barang WHERE id_barang = $1 FOR UPDATE`, [productRow.id_barang]);
    if (cleanQty > Number(locked.rows[0].jumlah_stok)) {
      throw new AppError('Jumlah keluar melebihi stok barang yang tersedia.', 409);
    }

    const { pickNearestBatchFirst } = await getNearExpirySettings(client);
    const orderClause = pickNearestBatchFirst
      ? 'ORDER BY tanggal_kedaluwarsa ASC NULLS LAST, tanggal_masuk ASC'
      : 'ORDER BY tanggal_masuk ASC, id_masuk ASC';

    let targetBatch = null;
    if (batchId) {
      const batchRows = await client.query(
        `SELECT id_masuk, sisa_stok FROM barang_masuk WHERE id_masuk = $1 AND id_barang = $2 AND sisa_stok > 0 FOR UPDATE`,
        [Number(batchId), productRow.id_barang]
      );
      targetBatch = batchRows.rows[0] || null;
      if (!targetBatch) throw new AppError('Batch yang dipilih tidak tersedia.', 404);
      if (cleanQty > Number(targetBatch.sisa_stok)) {
        throw new AppError('Jumlah keluar melebihi sisa stok pada batch yang dipilih.', 409);
      }
      await client.query(`UPDATE barang_masuk SET sisa_stok = sisa_stok - $1 WHERE id_masuk = $2`, [cleanQty, targetBatch.id_masuk]);
    } else {
      const availableBatches = await client.query(
        `SELECT id_masuk, sisa_stok FROM barang_masuk WHERE id_barang = $1 AND sisa_stok > 0 ${orderClause} FOR UPDATE`,
        [productRow.id_barang]
      );
      let rem = cleanQty;
      for (const batch of availableBatches.rows) {
        if (rem <= 0) break;
        const deduct = Math.min(rem, Number(batch.sisa_stok));
        await client.query(`UPDATE barang_masuk SET sisa_stok = sisa_stok - $1 WHERE id_masuk = $2`, [deduct, batch.id_masuk]);
        if (!targetBatch) targetBatch = batch;
        rem -= deduct;
      }
    }

    const outRes = await client.query(
      `INSERT INTO barang_keluar (id_barang, id_masuk, jumlah_keluar, tanggal_keluar, alasan, catatan) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id_keluar`,
      [productRow.id_barang, targetBatch?.id_masuk || null, cleanQty, exitDate ? new Date(exitDate) : new Date(), reason, note?.trim() || '']
    );
    const updated = await client.query(
      `UPDATE barang SET jumlah_stok = jumlah_stok - $1, updated_at = NOW() WHERE id_barang = $2 RETURNING jumlah_stok`,
      [cleanQty, productRow.id_barang]
    );

    await client.query('COMMIT');
    return {
      transactionId: outRes.rows[0].id_keluar,
      productId: productRow.kode_barang || generateProductCode(productRow.id_barang),
      productName: productRow.nama_barang,
      quantity: cleanQty,
      unit: productRow.satuan,
      reason,
      endingStock: Number(updated.rows[0].jumlah_stok),
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function getTodayStockOut() {
  const rows = await query(
    `SELECT bk.id_keluar, bk.jumlah_keluar, bk.tanggal_keluar, bk.alasan, b.kode_barang, b.id_barang, b.nama_barang, b.satuan
     FROM barang_keluar bk JOIN barang b ON b.id_barang = bk.id_barang
     WHERE bk.tanggal_keluar::date = CURRENT_DATE ORDER BY bk.tanggal_keluar DESC, bk.id_keluar DESC LIMIT 20`
  );

  return rows.map((r) => ({
    id: `OUT-${r.id_keluar}`,
    productId: r.kode_barang || generateProductCode(r.id_barang),
    name: r.nama_barang,
    meta: `${r.alasan || 'Terjual'} · ${formatTimeId(r.tanggal_keluar)}`,
    delta: `-${r.jumlah_keluar} ${r.satuan}`,
    tone: r.alasan === 'Kadaluwarsa' ? 'amber' : 'violet',
  }));
}
