import { query } from '../config/db.js';
import { formatDateShortId, formatTimeId, generateProductCode } from '../utils/inventoryHelper.js';

export async function getStockHistoryPeriods() {
  const stats = await query(
    `
      SELECT
        (SELECT COALESCE(SUM(jumlah_masuk), 0)::int FROM barang_masuk WHERE tanggal_masuk >= NOW() - INTERVAL '7 days') AS masuk_7d,
        (SELECT COALESCE(SUM(jumlah_keluar), 0)::int FROM barang_keluar WHERE tanggal_keluar >= NOW() - INTERVAL '7 days') AS keluar_7d,
        (SELECT COALESCE(SUM(jumlah_masuk), 0)::int FROM barang_masuk WHERE tanggal_masuk >= NOW() - INTERVAL '30 days') AS masuk_30d,
        (SELECT COALESCE(SUM(jumlah_keluar), 0)::int FROM barang_keluar WHERE tanggal_keluar >= NOW() - INTERVAL '30 days') AS keluar_30d,
        (SELECT COALESCE(SUM(jumlah_masuk), 0)::int FROM barang_masuk) AS masuk_all,
        (SELECT COALESCE(SUM(jumlah_keluar), 0)::int FROM barang_keluar) AS keluar_all
    `
  );

  const s = stats[0] || { masuk_7d: 0, keluar_7d: 0, masuk_30d: 0, keluar_30d: 0, masuk_all: 0, keluar_all: 0 };

  return [
    { id: '7-hari', label: '7 Hari Terakhir', masuk: s.masuk_7d, keluar: s.keluar_7d, total: s.masuk_7d + s.keluar_7d },
    { id: '30-hari', label: '30 Hari Terakhir', masuk: s.masuk_30d, keluar: s.keluar_30d, total: s.masuk_30d + s.keluar_30d },
    { id: 'semua', label: 'Semua Waktu', masuk: s.masuk_all, keluar: s.keluar_all, total: s.masuk_all + s.keluar_all },
  ];
}

export async function getStockHistory({ period = '7-hari', type = 'Semua Jenis', search = '' }) {
  let dateIn = '';
  let dateOut = '';
  if (period === '7-hari') {
    dateIn = `WHERE bm.tanggal_masuk >= NOW() - INTERVAL '7 days'`;
    dateOut = `WHERE bk.tanggal_keluar >= NOW() - INTERVAL '7 days'`;
  } else if (period === '30-hari') {
    dateIn = `WHERE bm.tanggal_masuk >= NOW() - INTERVAL '30 days'`;
    dateOut = `WHERE bk.tanggal_keluar >= NOW() - INTERVAL '30 days'`;
  }

  const inRows = await query(
    `SELECT bm.id_masuk AS trx_id, bm.jumlah_masuk AS quantity, bm.tanggal_masuk AS trx_date, bm.tanggal_kedaluwarsa, bm.catatan,
            b.id_barang, b.kode_barang, b.nama_barang, b.satuan, b.jumlah_stok
     FROM barang_masuk bm JOIN barang b ON b.id_barang = bm.id_barang ${dateIn}`
  );

  const outRows = await query(
    `SELECT bk.id_keluar AS trx_id, bk.jumlah_keluar AS quantity, bk.tanggal_keluar AS trx_date, bk.alasan, bk.catatan,
            b.id_barang, b.kode_barang, b.nama_barang, b.satuan, b.jumlah_stok
     FROM barang_keluar bk JOIN barang b ON b.id_barang = bk.id_barang ${dateOut}`
  );

  const combined = [
    ...inRows.map((r) => ({
      id: `IN-${r.trx_id}`,
      type: 'Masuk',
      code: r.kode_barang || generateProductCode(r.id_barang),
      name: r.nama_barang,
      unit: r.satuan,
      quantity: Number(r.quantity),
      deltaText: `+${r.quantity} ${r.satuan}`,
      endingStock: `${r.jumlah_stok} ${r.satuan}`,
      note: r.catatan || (r.tanggal_kedaluwarsa ? `Exp. ${formatDateShortId(r.tanggal_kedaluwarsa)}` : 'Restock barang'),
      time: formatTimeId(r.trx_date),
      rawDate: new Date(r.trx_date),
    })),
    ...outRows.map((r) => ({
      id: `OUT-${r.trx_id}`,
      type: 'Keluar',
      code: r.kode_barang || generateProductCode(r.id_barang),
      name: r.nama_barang,
      unit: r.satuan,
      quantity: Number(r.quantity),
      deltaText: `-${r.quantity} ${r.satuan}`,
      endingStock: `${r.jumlah_stok} ${r.satuan}`,
      note: r.catatan ? `${r.alasan} · ${r.catatan}` : r.alasan || 'Terjual',
      time: formatTimeId(r.trx_date),
      rawDate: new Date(r.trx_date),
    })),
  ].sort((a, b) => b.rawDate - a.rawDate);

  const q = String(search || '').trim().toLowerCase();
  const filtered = combined.filter((item) => {
    const matchType = !type || type === 'Semua Jenis' || type === 'Semua' || item.type === type;
    const matchSearch =
      !q || item.name.toLowerCase().includes(q) || item.code.toLowerCase().includes(q) || item.note.toLowerCase().includes(q);
    return matchType && matchSearch;
  });

  const todayStr = new Date().toISOString().slice(0, 10);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  const groupsMap = new Map();
  for (const item of filtered) {
    const isoDay = item.rawDate.toISOString().slice(0, 10);
    let heading = formatDateShortId(item.rawDate);
    if (isoDay === todayStr) heading = 'Hari ini';
    else if (isoDay === yesterdayStr) heading = 'Kemarin';

    if (!groupsMap.has(isoDay)) {
      groupsMap.set(isoDay, { id: isoDay, dateHeading: heading, items: [] });
    }
    groupsMap.get(isoDay).items.push({
      id: item.id,
      type: item.type,
      code: item.code,
      name: item.name,
      unit: item.unit,
      quantity: item.quantity,
      deltaText: item.deltaText,
      endingStock: item.endingStock,
      note: item.note,
      time: item.time,
    });
  }

  return Array.from(groupsMap.values());
}
