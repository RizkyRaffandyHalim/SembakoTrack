import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Download,
  Upload,
  Package,
  AlertTriangle,
  ChevronRight,
  ArrowDown,
  ArrowUp,
} from 'lucide-react';
import Topbar from '../../components/Topbar/Topbar';
import Button from '../../components/Button/Button';
import StatusBadge from '../../components/StatusBadge/StatusBadge';
import {
  dashboardSummary as initialSummary,
  dailyFlowChart as initialChart,
  expiryBreakdown as initialExpiry,
  fetchDashboardData,
} from '../../data/dummyInventory';
import './DashboardPage.css';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentDate, setCurrentDate] = useState(() => new Date());

  // State menampung data dari backend SQLite
  const [dashData, setDashData] = useState({
    dashboardSummary: initialSummary,
    dailyFlowChart: initialChart,
    expiryBreakdown: initialExpiry,
    dashboardNeedsAttention: [],
    dashboardRecentActivities: [],
  });

  useEffect(() => {
    fetchDashboardData()
      .then((res) => {
        setDashData(res);
      })
      .catch((err) => console.error('Gagal memuat dashboard:', err.message));
  }, []);

  const {
    dashboardSummary,
    dailyFlowChart,
    expiryBreakdown,
    dashboardNeedsAttention,
    dashboardRecentActivities,
  } = dashData;

  const maxChartValue = Math.max(
    ...dailyFlowChart.flatMap((entry) => [entry.masuk, entry.keluar]),
    1
  );

  useEffect(() => {
    const dateInterval = setInterval(() => {
      setCurrentDate(new Date());
    }, 60000);

    return () => clearInterval(dateInterval);
  }, []);

  const greetingDateBadge = currentDate.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const filteredAttention = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();
    if (!keyword) return dashboardNeedsAttention;
    return dashboardNeedsAttention.filter(
      (item) =>
        item.name.toLowerCase().includes(keyword) ||
        item.meta.toLowerCase().includes(keyword) ||
        item.status.toLowerCase().includes(keyword)
    );
  }, [searchQuery, dashboardNeedsAttention]);

  const filteredActivities = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();
    if (!keyword) return dashboardRecentActivities;
    return dashboardRecentActivities.filter(
      (item) =>
        item.title.toLowerCase().includes(keyword) ||
        item.subtitle.toLowerCase().includes(keyword)
    );
  }, [searchQuery, dashboardRecentActivities]);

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

  const renderStatIcon = (tone) => {
    if (tone === 'blue') return <Download size={15} />;
    if (tone === 'violet') return <Upload size={15} />;
    if (tone === 'amber') return <AlertTriangle size={15} />;
    return <Package size={15} />;
  };

  const renderSparkline = (tone) => {
    return (
      <svg
        viewBox="0 0 64 22"
        className={`st-dash-sparkline st-dash-sparkline--${tone}`}
        aria-hidden="true"
      >
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          points="2,18 16,12 28,15 42,6 54,9 62,3"
        />
      </svg>
    );
  };

  return (
    <section className="st-page st-dashboard-page">
      <Topbar
        title="Dashboard"
        subtitle="Ringkasan stok dan kadaluwarsa toko hari ini"
        searchValue={searchQuery}
        onSearchChange={(event) => setSearchQuery(event.target.value)}
        notifications={notifications}
      />

      <div className="st-dash-hero">
        <div className="st-dash-hero-main">
          <div className="st-dash-hero-date-pill">
            <Calendar size={12} />
            <span>{greetingDateBadge}</span>
          </div>

          <h2 className="st-dash-hero-title">{dashboardSummary.greetingTitle}</h2>
          <p className="st-dash-hero-desc">{dashboardSummary.greetingSubtitle}</p>

          <div className="st-dash-hero-actions">
            <Button
              type="button"
              className="st-dash-btn-primary"
              onClick={() => navigate('/barang-masuk')}
            >
              <Download size={14} />
              <span>Catat Barang Masuk</span>
            </Button>

            <Button
              type="button"
              className="st-dash-btn-secondary"
              onClick={() => navigate('/barang-keluar')}
            >
              <Upload size={14} />
              <span>Catat Barang Keluar</span>
            </Button>
          </div>
        </div>

        <div className="st-dash-hero-mini-grid">
          <button
            type="button"
            className="st-dash-mini-card"
            onClick={() => navigate('/kadaluwarsa')}
          >
            <span className="st-dash-mini-status st-dash-mini-status--aman">
              <span className="st-dash-mini-dot" />
              <span>Aman</span>
            </span>
            <strong className="st-dash-mini-value">{dashboardSummary.quickCounts.aman}</strong>
            <span className="st-dash-mini-unit">barang</span>
          </button>

          <button
            type="button"
            className="st-dash-mini-card"
            onClick={() => navigate('/kadaluwarsa')}
          >
            <span className="st-dash-mini-status st-dash-mini-status--mendekati">
              <span className="st-dash-mini-dot" />
              <span>Mendekati</span>
            </span>
            <strong className="st-dash-mini-value">{dashboardSummary.quickCounts.mendekati}</strong>
            <span className="st-dash-mini-unit">barang</span>
          </button>

          <button
            type="button"
            className="st-dash-mini-card"
            onClick={() => navigate('/kadaluwarsa')}
          >
            <span className="st-dash-mini-status st-dash-mini-status--kadaluwarsa">
              <span className="st-dash-mini-dot" />
              <span>Kadaluwarsa</span>
            </span>
            <strong className="st-dash-mini-value">{dashboardSummary.quickCounts.kadaluwarsa}</strong>
            <span className="st-dash-mini-unit">barang</span>
          </button>
        </div>
      </div>

      <div className="st-dash-stats-grid">
        {dashboardSummary.mainStats.map((stat) => (
          <div
            key={stat.id}
            role="button"
            tabIndex={0}
            className="st-dash-stat-card"
            onClick={() => navigate(stat.targetRoute)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                navigate(stat.targetRoute);
              }
            }}
          >
            <div className="st-dash-stat-top">
              <span className={`st-dash-stat-icon st-dash-stat-icon--${stat.tone}`}>
                {renderStatIcon(stat.tone)}
              </span>
              {renderSparkline(stat.tone)}
            </div>
            <span className="st-dash-stat-label">{stat.label}</span>
            <strong className="st-dash-stat-value">{stat.value}</strong>
          </div>
        ))}
      </div>

      <div className="st-dash-mid-grid">
        <section className="st-dash-card" aria-label="Barang Masuk vs Keluar">
          <div className="st-dash-card-header">
            <div>
              <h2 className="st-dash-card-title">Barang Masuk vs Keluar</h2>
              <p className="st-dash-card-subtitle">7 hari terakhir · dalam unit</p>
            </div>

            <div className="st-dash-legend">
              <span className="st-dash-legend-item">
                <span className="st-dash-legend-dot st-dash-legend-dot--masuk" />
                <span>Masuk</span>
              </span>
              <span className="st-dash-legend-item">
                <span className="st-dash-legend-dot st-dash-legend-dot--keluar" />
                <span>Keluar</span>
              </span>
            </div>
          </div>

          <div className="st-dash-bar-chart">
            {dailyFlowChart.map((entry) => {
              const masukHeight = `${Math.round((entry.masuk / maxChartValue) * 100)}%`;
              const keluarHeight = `${Math.round((entry.keluar / maxChartValue) * 100)}%`;

              return (
                <div key={entry.day} className="st-dash-bar-col">
                  <div className="st-dash-bar-pair">
                    <span
                      className="st-dash-bar st-dash-bar--masuk"
                      style={{ height: masukHeight }}
                      title={`${entry.day} Masuk: ${entry.masuk}`}
                    />
                    <span
                      className="st-dash-bar st-dash-bar--keluar"
                      style={{ height: keluarHeight }}
                      title={`${entry.day} Keluar: ${entry.keluar}`}
                    />
                  </div>
                  <span className="st-dash-bar-label">{entry.day}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="st-dash-card" aria-label="Status Kadaluwarsa">
          <div className="st-dash-card-header">
            <div>
              <h2 className="st-dash-card-title">Status Kadaluwarsa</h2>
              <p className="st-dash-card-subtitle">{expiryBreakdown.totalLabel}</p>
            </div>
          </div>

          <div className="st-dash-donut-wrap">
            <div className="st-dash-donut" aria-hidden="true">
              <div className="st-dash-donut-hole">
                <strong className="st-dash-donut-pct">{expiryBreakdown.percentageLabel}</strong>
                <span className="st-dash-donut-sub">{expiryBreakdown.captionLabel}</span>
              </div>
            </div>

            <ul className="st-dash-donut-legend">
              {expiryBreakdown.items.map((item) => (
                <li key={item.key} className="st-dash-donut-row">
                  <span className="st-dash-donut-left">
                    <span
                      className={`st-dash-donut-dot st-dash-donut-dot--${item.key}`}
                    />
                    <span className="st-dash-donut-label">{item.label}</span>
                  </span>
                  <strong className="st-dash-donut-count">{item.countText}</strong>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <div className="st-dash-bottom-grid">
        <section className="st-dash-card" aria-label="Perlu Diperiksa">
          <div className="st-dash-card-header">
            <div>
              <h2 className="st-dash-card-title">Perlu Diperiksa</h2>
              <p className="st-dash-card-subtitle">Diurutkan dari kadaluwarsa terdekat</p>
            </div>

            <button
              type="button"
              className="st-dash-link-btn"
              onClick={() => navigate('/kadaluwarsa')}
            >
              <span>&gt; Lihat semua</span>
            </button>
          </div>

          <div className="st-dash-table-head">
            <span>Barang</span>
            <span>Sisa Waktu</span>
            <span>Status</span>
            <span className="st-dash-col-spacer" aria-hidden="true" />
          </div>

          <ul className="st-dash-attention-list">
            {filteredAttention.length > 0 ? (
              filteredAttention.map((item) => {
                const isExpired = item.status === 'Kadaluwarsa';
                return (
                  <li
                    key={item.id}
                    className="st-dash-attention-row"
                    onClick={() => navigate(`/data-barang/${item.id}`)}
                  >
                    <div className="st-dash-item-main">
                      <span className="st-dash-item-icon">
                        <Package size={15} />
                      </span>
                      <div className="st-dash-item-text">
                        <strong>{item.name}</strong>
                        <span>{item.meta}</span>
                      </div>
                    </div>

                    <span
                      className={`st-dash-remaining ${
                        isExpired ? 'st-dash-remaining--danger' : 'st-dash-remaining--warning'
                      }`}
                    >
                      {item.remaining}
                    </span>

                    <div className="st-dash-item-status">
                      <StatusBadge label={item.status} />
                    </div>

                    <ChevronRight size={15} className="st-dash-row-chevron" />
                  </li>
                );
              })
            ) : (
              <li className="st-dash-empty-row">Tidak ada barang yang cocok dengan pencarian.</li>
            )}
          </ul>
        </section>

        <section className="st-dash-card" aria-label="Aktivitas Terbaru">
          <div className="st-dash-card-header">
            <div>
              <h2 className="st-dash-card-title">Aktivitas Terbaru</h2>
              <p className="st-dash-card-subtitle">Hari ini</p>
            </div>

            <button
              type="button"
              className="st-dash-link-btn st-dash-link-btn--green"
              onClick={() => navigate('/riwayat-stok')}
            >
              <span>Riwayat</span>
            </button>
          </div>

          <ul className="st-dash-activity-list">
            {filteredActivities.length > 0 ? (
              filteredActivities.map((act) => {
                const isIn = act.direction === 'in';
                return (
                  <li key={act.id} className="st-dash-activity-row">
                    <div className="st-dash-item-main">
                      <span
                        className={`st-dash-activity-icon ${
                          isIn ? 'st-dash-activity-icon--in' : 'st-dash-activity-icon--out'
                        }`}
                      >
                        {isIn ? <ArrowDown size={14} /> : <ArrowUp size={14} />}
                      </span>
                      <div className="st-dash-item-text">
                        <strong>{act.title}</strong>
                        <span>{act.subtitle}</span>
                      </div>
                    </div>

                    <span className="st-dash-activity-time">{act.time}</span>
                  </li>
                );
              })
            ) : (
              <li className="st-dash-empty-row">Tidak ada aktivitas yang cocok.</li>
            )}
          </ul>
        </section>
      </div>
    </section>
  );
}