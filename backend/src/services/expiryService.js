import { pool, query } from '../config/db.js';
import { AppError } from '../utils/appError.js';
import { evaluateBatchExpiry, generateProductCode } from '../utils/inventoryHelper.js';
import { getNearExpirySettings } from './productService.js';

export async function getExpiryBatches({ status = 'Semua', search = '' }) {
  const { nearExpiryDays } = await getNearExpirySettings();
  const rows = await query(
    `
      SELECT
        bm.id_masuk, bm.id_barang, bm.sisa_stok, bm.tanggal_masuk, bm.tanggal_kedaluwarsa,
        b.kode_barang, b.nama_barang, b.satuan, k.nama_kategori
      FROM barang_masuk bm
      JOIN barang b ON b.id_barang = bm.id_barang
      JOIN kategori k ON k.id_kategori = b.id_kategori
      WHERE b.is_aktif = TRUE AND bm.sisa_stok > 0
      ORDER BY bm.tanggal_kedaluwarsa ASC NULLS LAST, bm.tanggal_masuk ASC
    `
  );

  const counts = { Aman: 0, Mendekati: 0, Kadaluwarsa: 0, 'Tanpa Tanggal': 0 };

  const mapped = rows.map((r, index) => {
    const evalInfo = evaluateBatchExpiry(r.tanggal_kedaluwarsa, nearExpiryDays);
    counts[evalInfo.status] = (counts[evalInfo.status] || 0) + 1;
    const code = r.kode_barang || generateProductCode(r.id_barang);

    return {
      id: r.id_masuk,
      productId: code,
      name: r.nama_barang,
      category: r.nama_kategori,
      batchLabel: `Batch #${index + 1}`,
      stockText: `${r.sisa_stok} ${r.satuan}`,
      stock: Number(r.sisa_stok),
      unit: r.satuan,
      expiryDate: evalInfo.formattedExpiry,
      remainingText: evalInfo.remainingText,
      status: evalInfo.status,
      progressPercent: evalInfo.progressPercent,
    };
  });

  const summaryCards = [
    { id: 'aman', label: 'Aman', value: counts.Aman, tone: 'green' },
    { id: 'mendekati', label: 'Mendekati', value: counts.Mendekati, tone: 'amber' },
    { id: 'kadaluwarsa', label: 'Kadaluwarsa', value: counts.Kadaluwarsa, tone: 'red' },
    { id: 'tanpa-tanggal', label: 'Tanpa Tanggal', value: counts['Tanpa Tanggal'], tone: 'slate' },
  ];

  const filterChips = [
    { id: 'Semua', label: 'Semua', count: mapped.length },
    { id: 'Kadaluwarsa', label: 'Kadaluwarsa', count: counts.Kadaluwarsa },
    { id: 'Mendekati', label: 'Mendekati', count: counts.Mendekati },
    { id: 'Aman', label: 'Aman', count: counts.Aman },
    { id: 'Tanpa Tanggal', label: 'Tanpa Tanggal', count: counts['Tanpa Tanggal'] },
  ];

  const q = String(search || '').trim().toLowerCase();
  const filteredRows = mapped.filter((row) => {
    const matchStatus = !status || status === 'Semua' || row.status === status;
    const matchSearch =
      !q ||
      row.name.toLowerCase().includes(q) ||
      row.category.toLowerCase().includes(q) ||
      row.productId.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  return { summaryCards, filterChips, rows: filteredRows };
}

export async function pullExpiredBatch(batchId) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const batchRes = await client.query(
      `SELECT bm.id_masuk, bm.id_barang, bm.sisa_stok, b.nama_barang, b.satuan FROM barang_masuk bm JOIN barang b ON b.id_barang = bm.id_barang WHERE bm.id_masuk = $1 FOR UPDATE`,
      [Number(batchId)]
    );

    const batch = batchRes.rows[0];
    if (!batch) throw new AppError('Batch tidak ditemukan.', 404);
    const qtyToPull = Number(batch.sisa_stok);
    if (qtyToPull <= 0) throw new AppError('Stok batch sudah kosong.', 409);

    await client.query(`UPDATE barang_masuk SET sisa_stok = 0 WHERE id_masuk = $1`, [batch.id_masuk]);
    await client.query(
      `UPDATE barang SET jumlah_stok = GREATEST(0, jumlah_stok - $1), updated_at = NOW() WHERE id_barang = $2`,
      [qtyToPull, batch.id_barang]
    );
    await client.query(
      `INSERT INTO barang_keluar (id_barang, id_masuk, jumlah_keluar, tanggal_keluar, alasan, catatan) VALUES ($1, $2, $3, NOW(), 'Kadaluwarsa', 'Ditarik dari rak')`,
      [batch.id_barang, batch.id_masuk, qtyToPull]
    );

    await client.query('COMMIT');
    return { message: `${batch.nama_barang} (${qtyToPull} ${batch.satuan}) berhasil ditarik dari rak.` };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
