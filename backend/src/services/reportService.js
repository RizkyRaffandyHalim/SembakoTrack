import { query } from '../config/db.js';
import { generateProductCode } from '../utils/inventoryHelper.js';
import { getExpiryBatches } from './expiryService.js';

export async function getReportsSummary(period = 'minggu-ini') {
  let intervalClause = `tanggal_keluar >= NOW() - INTERVAL '7 days'`;
  let subtitle = '7 hari terakhir';
  if (period === 'bulan-ini' || period === 'Bulan ini') {
    intervalClause = `tanggal_keluar >= NOW() - INTERVAL '30 days'`;
    subtitle = '30 hari terakhir';
  } else if (period === '3-bulan' || period === '3 bulan') {
    intervalClause = `tanggal_keluar >= NOW() - INTERVAL '90 days'`;
    subtitle = '90 hari terakhir';
  }

  const rows = await query(
    `SELECT b.id_barang, b.kode_barang, b.nama_barang, b.satuan, COALESCE(SUM(bk.jumlah_keluar), 0)::int AS total_keluar
     FROM barang_keluar bk JOIN barang b ON b.id_barang = bk.id_barang
     WHERE ${intervalClause} AND bk.alasan = 'Terjual'
     GROUP BY b.id_barang, b.kode_barang, b.nama_barang, b.satuan ORDER BY total_keluar DESC LIMIT 5`
  );

  const totalSoldRes = await query(
    `SELECT COALESCE(SUM(jumlah_keluar), 0)::int AS total_sold FROM barang_keluar WHERE ${intervalClause} AND alasan = 'Terjual'`
  );

  const soldCount = totalSoldRes[0]?.total_sold || 0;
  const maxItemQty = rows[0]?.total_keluar || 1;

  return {
    topSubtitle: subtitle,
    soldCount,
    topProduct: rows[0]?.nama_barang || '-',
    profitRateLabel: '18%',
    modalShare: 70,
    familyShare: 30,
    topItems: rows.map((r, index) => ({
      rank: index + 1,
      id: r.kode_barang || generateProductCode(r.id_barang),
      name: r.nama_barang,
      soldText: `${r.total_keluar} ${r.satuan}`,
      barPercent: Math.max(15, Math.round((r.total_keluar / maxItemQty) * 100)),
    })),
  };
}

export async function getNotifications() {
  const expiryRes = await getExpiryBatches({});
  const urgentItems = expiryRes.rows
    .filter((r) => r.status === 'Kadaluwarsa' || r.status === 'Mendekati')
    .slice(0, 6)
    .map((r) => ({
      id: `exp-${r.id}`,
      type: r.status === 'Kadaluwarsa' ? 'expired' : 'warning',
      title: r.status === 'Kadaluwarsa' ? `${r.name} sudah kadaluwarsa` : `${r.name} mendekati kadaluwarsa`,
      detail: `${r.remainingText} · ${r.stockText}`,
      time: 'Baru',
      unread: true,
      targetProductId: r.productId,
    }));

  return { unreadCount: urgentItems.length, items: urgentItems };
}
