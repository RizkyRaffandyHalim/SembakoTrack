import { query } from '../config/db.js';
import { AppError } from '../utils/appError.js';
import {
  evaluateBatchExpiry,
  formatDateShortId,
  formatTimeId,
} from '../utils/inventoryHelper.js';
import {
  computeProductDisplayFields,
  getNearExpirySettings,
  resolveProductByIdentifier,
} from './productService.js';

export async function getProductDetail(identifier) {
  const productRow = await resolveProductByIdentifier(identifier);
  if (!productRow) throw new AppError('Barang tidak ditemukan.', 404);

  const { nearExpiryDays } = await getNearExpirySettings();
  const product = await computeProductDisplayFields(productRow, nearExpiryDays);

  const batchRows = await query(
    `SELECT id_masuk, jumlah_masuk, sisa_stok, tanggal_masuk, tanggal_kedaluwarsa
     FROM barang_masuk WHERE id_barang = $1 AND sisa_stok > 0
     ORDER BY tanggal_kedaluwarsa ASC NULLS LAST, tanggal_masuk ASC`,
    [productRow.id_barang]
  );

  const batches = batchRows.map((b, index) => {
    const evalInfo = evaluateBatchExpiry(b.tanggal_kedaluwarsa, nearExpiryDays);
    return {
      id: `BATCH-${product.code}-${b.id_masuk}`,
      dbId: b.id_masuk,
      label: `Batch #${index + 1}`,
      entryDate: formatDateShortId(b.tanggal_masuk),
      quantity: Number(b.sisa_stok),
      unit: product.unit,
      expiryDate: evalInfo.formattedExpiry,
      isExpiryHighlight: evalInfo.status === 'Mendekati' || evalInfo.status === 'Kadaluwarsa',
      status: evalInfo.status,
    };
  });

  const inHistory = await query(
    `SELECT id_masuk AS trx_id, jumlah_masuk AS qty, tanggal_masuk AS trx_date, tanggal_kedaluwarsa, catatan FROM barang_masuk WHERE id_barang = $1`,
    [productRow.id_barang]
  );
  const outHistory = await query(
    `SELECT id_keluar AS trx_id, jumlah_keluar AS qty, tanggal_keluar AS trx_date, alasan, catatan FROM barang_keluar WHERE id_barang = $1`,
    [productRow.id_barang]
  );

  const combinedHistory = [
    ...inHistory.map((h) => ({
      id: `IN-${h.trx_id}`,
      direction: 'in',
      deltaText: `+${h.qty} ${product.unit}`,
      timestamp: `${formatDateShortId(h.trx_date)} · ${formatTimeId(h.trx_date)}`,
      note: h.catatan || (h.tanggal_kedaluwarsa ? `Exp. ${formatDateShortId(h.tanggal_kedaluwarsa)}` : 'Barang masuk'),
      sortTime: new Date(h.trx_date).getTime(),
    })),
    ...outHistory.map((h) => ({
      id: `OUT-${h.trx_id}`,
      direction: 'out',
      deltaText: `-${h.qty} ${product.unit}`,
      timestamp: `${formatDateShortId(h.trx_date)} · ${formatTimeId(h.trx_date)}`,
      note: h.catatan ? `${h.alasan} · ${h.catatan}` : h.alasan || 'Terjual',
      sortTime: new Date(h.trx_date).getTime(),
    })),
  ]
    .sort((a, b) => b.sortTime - a.sortTime)
    .map(({ sortTime: _sortTime, ...rest }) => rest);

  const lastInDate = inHistory.length
    ? formatDateShortId(
        inHistory.reduce((latest, cur) =>
          new Date(cur.trx_date) > new Date(latest) ? cur.trx_date : latest
        , inHistory[0].trx_date)
      )
    : '-';

  let warningNote = '';
  if (product.status === 'Kadaluwarsa') {
    warningNote = `${product.name} memiliki batch yang sudah kadaluwarsa. Segera tarik dari rak.`;
  } else if (product.status === 'Mendekati') {
    warningNote = `${product.name} mendekati tanggal kadaluwarsa. Prioritaskan untuk dijual lebih dulu.`;
  }

  return { product, lastInDate, warningNote, batches, history: combinedHistory };
}
