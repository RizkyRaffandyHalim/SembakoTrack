import { useCallback, useEffect, useMemo, useState } from 'react';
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
import { dashboardApi } from '../../api/inventoryApi';
import './DashboardPage.css';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [summaryData, setSummaryData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const data = await dashboardApi.getSummary();
      setSummaryData(data);
    } catch (error) {
      setErrorMessage(error.message || 'Gagal memuat ringkasan dashboard.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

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

  const dashboardSummary = useMemo(() => {
    if (summaryData) return summaryData;
    return {
      greetingTitle: 'Selamat datang',
      greetingSubtitle: 'Memuat ringkasan stok toko...',
      quickCounts: { aman: 0, mendekati: 0, kadaluwarsa: 0 },
      mainStats: [
        { id: 'jenis-barang', label: 'Jenis Barang', value: 0, tone: 'green', targetRoute: '/data-barang' },
        { id: 'barang-masuk', label: 'Barang Masuk', value: 0, tone: 'blue', targetRoute: '/barang-masuk' },
        { id: 'barang-keluar', label: 'Barang Keluar', value: 0, tone: 'violet', targetRoute: '/barang-keluar' },
        { id: 'perlu-diperiksa', label: 'Perlu Diperiksa', value: 0, tone: 'amber', targetRoute: '/kadaluwarsa' },
      ],
      dailyFlowChart: [],
      expiryBreakdown: {
        percentageLabel: '100%',
        captionLabel: 'stok aman',
        totalLabel: '0 jenis barang',
        items: [
          { key: 'aman', label: 'Aman', countText: '0 barang' },
          { key: 'mendekati', label: 'Mendekati', countText: '0 barang' },
          { key: 'kadaluwarsa', label: 'Kadaluwarsa', countText: '0 barang' },
        ],
      },
      needsAttention: [],
      recentActivities: [],
    };
  }, [summaryData]);

  const dailyFlowChart = dashboardSummary.dailyFlowChart || [];
  const expiryBreakdown = dashboardSummary.expiryBreakdown || {
    percentageLabel: '100%',
    captionLabel: 'stok aman',
    totalLabel: '0 jenis barang',
    items: [],
  };
  const maxChartValue = Math.max(
    1,
    ...dailyFlowChart.flatMap((entry) => [entry.masuk || 0, entry.keluar || 0])
  );

  const donutGradient = useMemo(() => {
    const items = expiryBreakdown?.items || [];
    const getCount = (key) => {
      const found = items.find((item) => item.key === key);
      if (!found) return 0;
      if (typeof found.count === 'number') return found.count;
      return parseInt(found.countText, 10) || 0;
    };

    const aman = getCount('aman');
    const mendekati = getCount('mendekati');
    const kadaluwarsa = getCount('kadaluwarsa');
    const total = aman + mendekati + kadaluwarsa;

    if (total <= 0) {
      return 'conic-gradient(var(--color-border-subtle) 0% 100%)';
    }

    const amanPct = (aman / total) * 100;
    const mendekatiEndPct = ((aman + mendekati) / total) * 100;

    return `conic-gradient(
      var(--color-brand-600) 0% ${amanPct.toFixed(2)}%,
      var(--color-warning-500) ${amanPct.toFixed(2)}% ${mendekatiEndPct.toFixed(2)}%,
      var(--color-danger-500) ${mendekatiEndPct.toFixed(2)}% 100%
    )`;
  }, [expiryBreakdown]);

  const filteredAttention = useMemo(() => {
    const source = dashboardSummary.needsAttention || [];
    const keyword = searchQuery.trim().toLowerCase();
    if (!keyword) return source;
    return source.filter(
      (item) =>
        item.name.toLowerCase().includes(keyword) ||
        item.meta.toLowerCase().includes(keyword) ||
        item.status.toLowerCase().includes(keyword)
    );
  }, [dashboardSummary.needsAttention, searchQuery]);

  const filteredActivities = useMemo(() => {
    const source = dashboardSummary.recentActivities || [];
    const keyword = searchQuery.trim().toLowerCase();
    if (!keyword) return source;
    return source.filter(
      (item) =>
        item.title.toLowerCase().includes(keyword) ||
        item.subtitle.toLowerCase().includes(keyword)
    );
  }, [dashboardSummary.recentActivities, searchQuery]);

  const notifications = useMemo(
    () =>
      (dashboardSummary.needsAttention || []).slice(0, 3).map((item) => ({
        id: item.id,
        type: item.status === 'Kadaluwarsa' ? 'expired' : 'warning',
        title: item.name,
        detail: `${item.remaining} · ${item.status}`,
      })),
    [dashboardSummary.needsAttention]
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

      {errorMessage && (
        <div
          style={{
            marginBottom: '14px',
            padding: '12px 16px',
            borderRadius: '10px',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#991b1b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            fontSize: '13px',
          }}
          role="alert"
        >
          <span>{errorMessage}</span>
          <Button type="button" onClick={loadDashboard}>
            Coba lagi
          </Button>
        </div>
      )}

      {isLoading && !summaryData && (
        <p style={{ margin: '0 0 12px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
          Memuat data dashboard dari server...
        </p>
      )}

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
            <div
              className="st-dash-donut"
              aria-hidden="true"
              style={{ background: donutGradient }}
            >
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