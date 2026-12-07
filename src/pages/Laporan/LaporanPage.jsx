import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart2, Upload, Award, Wallet } from 'lucide-react';
import Topbar from '../../components/Topbar/Topbar';
import {
  dashboardSummary,
  dashboardNeedsAttention,
  fetchLaporanData,
} from '../../data/dummyInventory';
import './LaporanPage.css';

const periodTabs = ['Minggu ini', 'Bulan ini', '3 bulan'];

const DONUT_RADIUS = 50;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

// ✅ Ganti baris 19–35 menjadi:
export default function LaporanPage() {
  const navigate = useNavigate();

  const [selectedPeriod, setSelectedPeriod] = useState('Minggu ini');
  const [topbarSearch, setTopbarSearch] = useState('');
  const [activeReport, setActiveReport] = useState({
    topSubtitle: '5 barang paling banyak keluar minggu ini',
    soldCount: 0,
    topProduct: '-',
    profitRateLabel: '7,5%',
    modalShare: 60,
    familyShare: 40,
    topItems: [],
  });

  useEffect(() => {
    fetchLaporanData(selectedPeriod)
      .then((data) => setActiveReport(data))
      .catch((err) => console.error('Gagal memuat laporan:', err.message));
  }, [selectedPeriod]);

  const notifications = useMemo(
    () =>
      dashboardNeedsAttention.slice(0, 3).map((item) => {
        const hasRemaining = item.remaining && item.remaining !== '-';
        const extraInfo = hasRemaining ? item.remaining : item.meta;

        return {
          id: item.id,
          title: item.name,
          detail: extraInfo ? `${extraInfo} · ${item.status}` : item.status,
        };
      }),
    [dashboardNeedsAttention]
  );

  const modalDashLength = (activeReport.modalShare / 100) * DONUT_CIRCUMFERENCE;
  const familyDashLength =
    (activeReport.familyShare / 100) * DONUT_CIRCUMFERENCE;

  return (
    <section className="st-page st-lp-page">
      <Topbar
        title="Laporan"
        subtitle="Barang terlaris dan ringkasan keuangan toko"
        searchValue={topbarSearch}
        onSearchChange={(e) => {
          const val = e.target.value;
          setTopbarSearch(val);
          if (val.trim()) {
            navigate('/data-barang');
          }
        }}
        dateLabel={dashboardSummary.topbarDateLabel}
        notifications={notifications}
      />

      <div className="st-lp-phase-banner" role="note">
        <span className="st-lp-phase-icon" aria-hidden="true">
          <BarChart2 size={18} />
        </span>
        <div className="st-lp-phase-content">
          <div className="st-lp-phase-title-row">
            <strong className="st-lp-phase-title">
              Laporan penjualan &amp; keuangan
            </strong>
            <span className="st-lp-phase-badge">
              <span className="st-lp-phase-dot" aria-hidden="true" />
              <span>Fase Lanjutan</span>
            </span>
          </div>
          <p className="st-lp-phase-desc">
            Fitur KF-07 &amp; KF-08 termasuk pengembangan lanjutan. Data keuangan
            ditampilkan dalam persentase.
          </p>
        </div>
      </div>

      <div className="st-lp-period-row" role="tablist" aria-label="Periode laporan">
        {periodTabs.map((tab) => {
          const isActive = selectedPeriod === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`st-lp-period-btn ${isActive ? 'is-active' : ''}`}
              onClick={() => setSelectedPeriod(tab)}
            >
              {tab}
            </button>
          );
        })}
      </div>

      <div className="st-lp-stats-grid">
        <div className="st-lp-stat-card">
          <div className="st-lp-stat-top">
            <div className="st-lp-stat-label-group">
              <span className="st-lp-stat-icon is-violet" aria-hidden="true">
                <Upload size={16} />
              </span>
              <span className="st-lp-stat-label">Barang Terjual</span>
            </div>
            <svg
              className="st-lp-sparkline is-violet"
              viewBox="0 0 64 26"
              width="54"
              height="22"
              aria-hidden="true"
            >
              <polyline
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points="2,22 14,17 26,19 38,10 50,12 62,4"
              />
            </svg>
          </div>
          <strong className="st-lp-stat-value">{activeReport.soldCount}</strong>
        </div>

        <div className="st-lp-stat-card">
          <div className="st-lp-stat-top">
            <div className="st-lp-stat-label-group">
              <span className="st-lp-stat-icon is-green" aria-hidden="true">
                <Award size={16} />
              </span>
              <span className="st-lp-stat-label">Produk Terlaris</span>
            </div>
            <svg
              className="st-lp-sparkline is-green"
              viewBox="0 0 64 26"
              width="54"
              height="22"
              aria-hidden="true"
            >
              <polyline
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points="2,21 14,16 26,18 38,9 50,11 62,4"
              />
            </svg>
          </div>
          <strong className="st-lp-stat-value">{activeReport.topProduct}</strong>
        </div>

        <div className="st-lp-stat-card">
          <div className="st-lp-stat-top">
            <div className="st-lp-stat-label-group">
              <span className="st-lp-stat-icon is-blue" aria-hidden="true">
                <Wallet size={16} />
              </span>
              <span className="st-lp-stat-label">Rata-rata Keuntungan</span>
            </div>
            <svg
              className="st-lp-sparkline is-blue"
              viewBox="0 0 64 26"
              width="54"
              height="22"
              aria-hidden="true"
            >
              <polyline
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points="2,22 14,18 26,16 38,11 50,10 62,4"
              />
            </svg>
          </div>
          <strong className="st-lp-stat-value">
            {activeReport.profitRateLabel}
          </strong>
        </div>
      </div>

      <div className="st-lp-bottom-grid">
        <div className="st-lp-best-card">
          <div className="st-lp-card-header">
            <h2 className="st-lp-card-title">Barang Terlaris</h2>
            <p className="st-lp-card-subtitle">{activeReport.topSubtitle}</p>
          </div>

          <div className="st-lp-best-list">
            {activeReport.topItems.map((item) => (
              <div key={item.rank} className="st-lp-best-item">
                <div className="st-lp-best-item-top">
                  <div className="st-lp-best-left">
                    <span
                      className={`st-lp-rank-badge ${
                        item.rank === 1 ? 'is-top' : ''
                      }`}
                    >
                      {item.rank}
                    </span>
                    <strong className="st-lp-best-name">{item.name}</strong>
                  </div>
                  <strong className="st-lp-best-amount">
                    {item.amountText}
                  </strong>
                </div>

                <div className="st-lp-best-track">
                  <span
                    className="st-lp-best-fill"
                    style={{ width: `${item.barPercent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="st-lp-alloc-card">
          <div className="st-lp-card-header">
            <h2 className="st-lp-card-title">Alokasi Keuntungan</h2>
            <p className="st-lp-card-subtitle">
              Contoh pembagian, sesuaikan dengan toko
            </p>
          </div>

          <div className="st-lp-donut-wrap">
            <svg
              className="st-lp-donut-svg"
              viewBox="0 0 132 132"
              width="132"
              height="132"
              aria-hidden="true"
            >
              <g transform="rotate(-90 66 66)">
                <circle
                  cx="66"
                  cy="66"
                  r={DONUT_RADIUS}
                  fill="none"
                  stroke="#059669"
                  strokeWidth="16"
                  strokeDasharray={`${modalDashLength} ${DONUT_CIRCUMFERENCE}`}
                  strokeDashoffset="0"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={DONUT_RADIUS}
                  fill="none"
                  stroke="#84cc16"
                  strokeWidth="16"
                  strokeDasharray={`${familyDashLength} ${DONUT_CIRCUMFERENCE}`}
                  strokeDashoffset={-modalDashLength}
                />
              </g>
            </svg>

            <div className="st-lp-donut-center">
              <strong className="st-lp-donut-percent">
                {activeReport.profitRateLabel}
              </strong>
              <span className="st-lp-donut-caption">keuntungan</span>
            </div>
          </div>

          <div className="st-lp-legend-list">
            <div className="st-lp-legend-row">
              <div className="st-lp-legend-left">
                <span className="st-lp-legend-dot is-modal" aria-hidden="true" />
                <span className="st-lp-legend-label">Modal stok</span>
              </div>
              <strong className="st-lp-legend-value">
                {activeReport.modalShare}%
              </strong>
            </div>

            <div className="st-lp-legend-row">
              <div className="st-lp-legend-left">
                <span
                  className="st-lp-legend-dot is-family"
                  aria-hidden="true"
                />
                <span className="st-lp-legend-label">Kebutuhan keluarga</span>
              </div>
              <strong className="st-lp-legend-value">
                {activeReport.familyShare}%
              </strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}