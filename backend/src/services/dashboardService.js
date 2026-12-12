import { query } from '../config/db.js';
import { getNearExpirySettings, listProducts } from './productService.js';
import { getExpiryBatches } from './expiryService.js';
import { getStockHistory } from './historyService.js';

export async function getDashboardSummary() {
  const { nearExpiryDays } = await getNearExpirySettings();
  const [productsRes, expiryRes, inTotals, outTotals, recentHistory, settingsRows] =
    await Promise.all([
      listProducts({}),
      getExpiryBatches({}),
      query(`SELECT COALESCE(SUM(jumlah_masuk), 0)::int AS total FROM barang_masuk`),
      query(`SELECT COALESCE(SUM(jumlah_keluar), 0)::int AS total FROM barang_keluar`),
      getStockHistory({ period: '7-hari' }),
      query(`SELECT owner_name FROM settings ORDER BY id ASC LIMIT 1`),
    ]);

  const ownerName = settingsRows[0]?.owner_name || 'Pak Affan';
  const totalProducts = productsRes.items.length;
  const amanCount = productsRes.items.filter((i) => i.status === 'Aman' || i.status === 'Tanpa Tanggal').length;
  const mendekatiCount = productsRes.items.filter((i) => i.status === 'Mendekati').length;
  const kadaluwarsaCount = productsRes.items.filter((i) => i.status === 'Kadaluwarsa').length;
  const needsAttentionCount = mendekatiCount + kadaluwarsaCount;
  const amanPercent = totalProducts > 0 ? Math.round((amanCount / totalProducts) * 100) : 100;

  const dayLabels = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const dailyMap = new Map();
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dailyMap.set(d.toISOString().slice(0, 10), { day: dayLabels[d.getDay()], masuk: 0, keluar: 0 });
  }

  const dailyIn = await query(
    `SELECT tanggal_masuk::date::text AS day_date, COALESCE(SUM(jumlah_masuk), 0)::int AS total
     FROM barang_masuk WHERE tanggal_masuk >= CURRENT_DATE - INTERVAL '6 days' GROUP BY tanggal_masuk::date`
  );
  for (const r of dailyIn) {
    if (dailyMap.has(r.day_date)) dailyMap.get(r.day_date).masuk = r.total;
  }

  const dailyOut = await query(
    `SELECT tanggal_keluar::date::text AS day_date, COALESCE(SUM(jumlah_keluar), 0)::int AS total
     FROM barang_keluar WHERE tanggal_keluar >= CURRENT_DATE - INTERVAL '6 days' GROUP BY tanggal_keluar::date`
  );
  for (const r of dailyOut) {
    if (dailyMap.has(r.day_date)) dailyMap.get(r.day_date).keluar = r.total;
  }

  const needsAttention = expiryRes.rows
    .filter((r) => r.status === 'Kadaluwarsa' || r.status === 'Mendekati')
    .slice(0, 5)
    .map((r) => ({
      id: r.productId,
      name: r.name,
      meta: `${r.stockText} · exp. ${r.expiryDate}`,
      remaining: r.remainingText,
      status: r.status,
    }));

  const recentActivities = recentHistory
    .flatMap((g) => g.items)
    .slice(0, 5)
    .map((item) => ({
      id: item.id,
      title: item.name,
      subtitle: `${item.type} · ${item.deltaText}`,
      time: item.time,
      direction: item.type === 'Masuk' ? 'in' : 'out',
    }));

  return {
    nearExpiryDays,
    greetingTitle: `Selamat datang, ${ownerName}`,
    greetingSubtitle:
      needsAttentionCount > 0
        ? `Ada ${needsAttentionCount} barang yang perlu diperiksa hari ini. Cek dulu sebelum toko buka, ya.`
        : 'Semua stok dalam kondisi aman hari ini.',
    quickCounts: { aman: amanCount, mendekati: mendekatiCount, kadaluwarsa: kadaluwarsaCount },
    mainStats: [
      { id: 'jenis-barang', label: 'Jenis Barang', value: totalProducts, tone: 'green', targetRoute: '/data-barang' },
      { id: 'barang-masuk', label: 'Barang Masuk', value: inTotals[0]?.total || 0, tone: 'blue', targetRoute: '/barang-masuk' },
      { id: 'barang-keluar', label: 'Barang Keluar', value: outTotals[0]?.total || 0, tone: 'violet', targetRoute: '/barang-keluar' },
      { id: 'perlu-diperiksa', label: 'Perlu Diperiksa', value: needsAttentionCount, tone: 'amber', targetRoute: '/kadaluwarsa' },
    ],
    dailyFlowChart: Array.from(dailyMap.values()),
    expiryBreakdown: {
      percentageLabel: `${amanPercent}%`,
      captionLabel: 'stok aman',
      totalLabel: `${totalProducts} jenis barang`,
      items: [
        { key: 'aman', label: 'Aman', countText: `${amanCount} barang` },
        { key: 'mendekati', label: 'Mendekati', countText: `${mendekatiCount} barang` },
        { key: 'kadaluwarsa', label: 'Kadaluwarsa', countText: `${kadaluwarsaCount} barang` },
      ],
    },
    needsAttention,
    recentActivities,
  };
}

export async function getLoginHighlights() {
  const [stockRows, movementRows, expiryData] = await Promise.all([
    query(
      `SELECT COALESCE(SUM(jumlah_stok), 0)::int AS total
       FROM barang
       WHERE is_aktif = TRUE`
    ),
    query(
      `SELECT
         COALESCE((
           SELECT SUM(bm.jumlah_masuk)
           FROM barang_masuk bm
           JOIN barang b ON b.id_barang = bm.id_barang
           WHERE b.is_aktif = TRUE
             AND bm.tanggal_masuk >= NOW() - INTERVAL '7 days'
         ), 0)::int AS total_in,
         COALESCE((
           SELECT SUM(bk.jumlah_keluar)
           FROM barang_keluar bk
           JOIN barang b ON b.id_barang = bk.id_barang
           WHERE b.is_aktif = TRUE
             AND bk.tanggal_keluar >= NOW() - INTERVAL '7 days'
         ), 0)::int AS total_out`
    ),
    getExpiryBatches({}),
  ]);

  const weeklyStockChange =
    Number(movementRows[0]?.total_in || 0) - Number(movementRows[0]?.total_out || 0);
  const urgentBatch = expiryData.rows.find(
    (row) => row.status === 'Kadaluwarsa' || row.status === 'Mendekati'
  );

  return {
    totalStock: Number(stockRows[0]?.total || 0),
    weeklyStockChange,
    urgentItem: urgentBatch
      ? {
          name: urgentBatch.name,
          status: urgentBatch.status,
          remaining: urgentBatch.remainingText,
        }
      : null,
  };
}
