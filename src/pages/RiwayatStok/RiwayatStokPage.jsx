import { Fragment, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Filter,
  Search,
  History,
  Download,
  Upload,
  Package,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Topbar from '../../components/Topbar/Topbar';
import {
  dashboardSummary,
  dashboardNeedsAttention,
  riwayatPeriodeOptions,
  fetchRiwayatStokData,
} from '../../data/dummyInventory';
import './RiwayatStokPage.css';

const PAGE_SIZE = 10;

export default function RiwayatStokPage() {
  const [groups, setGroups] = useState([]);
  const [periodeOptions, setPeriodeOptions] = useState(riwayatPeriodeOptions);
  const [selectedPeriode, setSelectedPeriode] = useState(
    riwayatPeriodeOptions[0].id
  );
  const [typeFilter, setTypeFilter] = useState('Semua Jenis');
  const [historySearch, setHistorySearch] = useState('');
  const [topbarSearch, setTopbarSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchRiwayatStokData()
      .then((res) => {
        setGroups(res.groups);
        if (res.periodeOptions.length > 0) {
          setPeriodeOptions(res.periodeOptions);
          setSelectedPeriode(res.periodeOptions[0].id);
        }
      })
      .catch((err) => console.error('Gagal memuat riwayat stok:', err.message));
  }, []);

  const handleStatCardClick = (filter) => {
    setTypeFilter(filter);
    setCurrentPage(1);
  };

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


  const activePeriode = useMemo(() => {
    return (
      periodeOptions.find((p) => p.id === selectedPeriode) ||
      periodeOptions[0]
    );
  }, [selectedPeriode]);

  const combinedQuery = `${historySearch} ${topbarSearch}`.trim().toLowerCase();

  const filteredGroups = useMemo(() => {
    return groups
      .map((grp) => {
        const matchingItems = grp.items.filter((item) => {
          const matchesType =
            typeFilter === 'Semua Jenis' || item.type === typeFilter;
          const matchesQuery =
            !combinedQuery ||
            item.name.toLowerCase().includes(combinedQuery) ||
            item.code.toLowerCase().includes(combinedQuery) ||
            item.note.toLowerCase().includes(combinedQuery);
          return matchesType && matchesQuery;
        });

        return {
          ...grp,
          items: matchingItems,
        };
      })
      .filter((grp) => grp.items.length > 0);
  }, [groups, typeFilter, combinedQuery]);

  const matchedCount = useMemo(
    () => filteredGroups.reduce((acc, grp) => acc + grp.items.length, 0),
    [filteredGroups]
  );

  const totalPages = Math.max(1, Math.ceil(matchedCount / PAGE_SIZE));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const startIndex = (safeCurrentPage - 1) * PAGE_SIZE;
  const endIndex = Math.min(startIndex + PAGE_SIZE, matchedCount);

  const paginatedGroups = useMemo(() => {
    let currentIndex = 0;
    const result = [];

    filteredGroups.forEach((grp) => {
      const groupStart = currentIndex;
      const groupEnd = currentIndex + grp.items.length;

      const visibleStart = Math.max(groupStart, startIndex);
      const visibleEnd = Math.min(groupEnd, endIndex);

      if (visibleStart < visibleEnd) {
        result.push({
          ...grp,
          items: grp.items.slice(
            visibleStart - groupStart,
            visibleEnd - groupStart
          ),
        });
      }

      currentIndex = groupEnd;
    });

    return result;
  }, [filteredGroups, startIndex, endIndex]);

  const startItem = matchedCount === 0 ? 0 : startIndex + 1;
  const endItem = endIndex;

  const isDefaultView =
    selectedPeriode === periodeOptions[0].id &&
    typeFilter === 'Semua Jenis' &&
    !combinedQuery;

  const displayedTotalTx = isDefaultView ? activePeriode.total : matchedCount;
  const displayedInCount = useMemo(() => {
    if (isDefaultView) return activePeriode.masuk;
    return filteredGroups.reduce(
      (acc, grp) => acc + grp.items.filter((i) => i.type === 'Masuk').length,
      0
    );
  }, [isDefaultView, activePeriode, filteredGroups]);

  const displayedOutCount = useMemo(() => {
    if (isDefaultView) return activePeriode.keluar;
    return filteredGroups.reduce(
      (acc, grp) => acc + grp.items.filter((i) => i.type === 'Keluar').length,
      0
    );
  }, [isDefaultView, activePeriode, filteredGroups]);

  const pageNumbers = useMemo(() => {
    if (totalPages <= 4) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    if (safeCurrentPage <= 3) {
      return [1, 2, 3];
    }

    if (safeCurrentPage >= totalPages - 2) {
      return [totalPages - 2, totalPages - 1, totalPages];
    }

    return [
      safeCurrentPage - 1,
      safeCurrentPage,
      safeCurrentPage + 1,
    ];
  }, [safeCurrentPage, totalPages]);

  return (
    <section className="st-page st-rs-page">
      <Topbar
        title="Riwayat Stok"
        subtitle="Semua catatan barang masuk dan keluar tersimpan otomatis"
        searchValue={topbarSearch}
        onSearchChange={(e) => {
          setTopbarSearch(e.target.value);
          setCurrentPage(1);
        }}
        dateLabel={dashboardSummary.topbarDateLabel}
        notifications={notifications}
      />

      <div className="st-rs-filter-row">
        <div className="st-rs-filter-control">
          <Calendar size={14} className="st-rs-filter-icon" />
          <select
            aria-label="Rentang tanggal riwayat"
            value={selectedPeriode}
            onChange={(e) => {
              setSelectedPeriode(e.target.value);
              setCurrentPage(1);
            }}
            className="st-rs-select"
          >
            {periodeOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="st-rs-filter-control">
          <Filter size={14} className="st-rs-filter-icon" />
          <select
            aria-label="Filter jenis transaksi"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="st-rs-select"
          >
            <option value="Semua Jenis">Semua Jenis</option>
            <option value="Masuk">Masuk</option>
            <option value="Keluar">Keluar</option>
          </select>
        </div>

        <div className="st-rs-search-box">
          <Search size={14} className="st-rs-filter-icon" />
          <input
            type="text"
            value={historySearch}
            onChange={(e) => {
              setHistorySearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Cari barang di riwayat.."
            aria-label="Cari barang di riwayat"
            className="st-rs-search-input"
          />
        </div>
      </div>

      <div className="st-rs-stats-grid">
        <div
          className={`st-rs-stat-card ${
            typeFilter === 'Semua Jenis' ? 'is-active' : ''
          }`}
          role="button"
          tabIndex={0}
          aria-pressed={typeFilter === 'Semua Jenis'}
          onClick={() => handleStatCardClick('Semua Jenis')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleStatCardClick('Semua Jenis');
            }
          }}
        >
          <div className="st-rs-stat-top">
            <div className="st-rs-stat-label-group">
              <span className="st-rs-stat-icon is-green" aria-hidden="true">
                <History size={16} />
              </span>
              <span className="st-rs-stat-label">Total Transaksi</span>
            </div>
            <svg
              className="st-rs-sparkline is-green"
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
          <strong className="st-rs-stat-value">{displayedTotalTx}</strong>
        </div>

        <div
          className={`st-rs-stat-card ${
            typeFilter === 'Masuk' ? 'is-active' : ''
          }`}
          role="button"
          tabIndex={0}
          aria-pressed={typeFilter === 'Masuk'}
          onClick={() => handleStatCardClick('Masuk')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleStatCardClick('Masuk');
            }
          }}
        >
          <div className="st-rs-stat-top">
            <div className="st-rs-stat-label-group">
              <span className="st-rs-stat-icon is-blue" aria-hidden="true">
                <Download size={16} />
              </span>
              <span className="st-rs-stat-label">Barang Masuk</span>
            </div>
            <svg
              className="st-rs-sparkline is-blue"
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
                points="2,21 14,17 26,18 38,10 50,11 62,5"
              />
            </svg>
          </div>
          <strong className="st-rs-stat-value">{displayedInCount}</strong>
        </div>

        <div
          className={`st-rs-stat-card ${
            typeFilter === 'Keluar' ? 'is-active' : ''
          }`}
          role="button"
          tabIndex={0}
          aria-pressed={typeFilter === 'Keluar'}
          onClick={() => handleStatCardClick('Keluar')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleStatCardClick('Keluar');
            }
          }}
        >
          <div className="st-rs-stat-top">
            <div className="st-rs-stat-label-group">
              <span className="st-rs-stat-icon is-violet" aria-hidden="true">
                <Upload size={16} />
              </span>
              <span className="st-rs-stat-label">Barang Keluar</span>
            </div>
            <svg
              className="st-rs-sparkline is-violet"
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
          <strong className="st-rs-stat-value">{displayedOutCount}</strong>
        </div>
      </div>

      <div className="st-rs-log-card">
        <div className="st-rs-log-header">
          <h2 className="st-rs-log-title">Log Transaksi Stok</h2>
          <p className="st-rs-log-subtitle">
            Tercatat otomatis setiap ada barang masuk atau keluar
          </p>
        </div>

        <div className="st-rs-table-scroll">
          <table className="st-rs-table">
            <thead>
              <tr>
                <th>Waktu</th>
                <th>Barang</th>
                <th>Jenis</th>
                <th>Jumlah</th>
                <th>Stok Akhir</th>
                <th>Keterangan</th>
              </tr>
            </thead>
            <tbody>
              {paginatedGroups.length === 0 && (
                <tr>
                  <td colSpan={6} className="st-rs-empty-cell">
                    Tidak ada transaksi yang ditemukan.
                  </td>
                </tr>
              )}

              {paginatedGroups.map((grp) => (
                <Fragment key={grp.id}>
                  <tr className="st-rs-group-row">
                    <td colSpan={6}>
                      <div className="st-rs-group-label">
                        <Calendar size={12} />
                        <span>{grp.dateHeading}</span>
                      </div>
                    </td>
                  </tr>

                  {grp.items.map((item) => (
                    <tr key={item.id}>
                      <td className="st-rs-time-cell">{item.time}</td>
                      <td>
                        <div className="st-rs-product-cell">
                          <span
                            className="st-rs-product-thumb"
                            aria-hidden="true"
                          >
                            <Package size={15} />
                          </span>
                          <div className="st-rs-product-meta">
                            <strong className="st-rs-product-name">
                              {item.name}
                            </strong>
                            <span className="st-rs-product-code">
                              {item.code}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`st-rs-type-pill ${
                            item.type === 'Masuk' ? 'is-in' : 'is-out'
                          }`}
                        >
                          <span className="st-rs-type-dot" aria-hidden="true" />
                          <span>{item.type}</span>
                        </span>
                      </td>
                      <td>
                        <strong
                          className={`st-rs-qty-text is-${item.quantityTone}`}
                        >
                          {item.quantityText}
                        </strong>
                      </td>
                      <td className="st-rs-stock-cell">{item.endingStock}</td>
                      <td>
                        <span
                          className={`st-rs-note-text ${
                            item.noteTone === 'danger' ? 'is-danger' : ''
                          }`}
                        >
                          {item.note}
                        </span>
                      </td>
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>

        <div className="st-rs-footer">
          <span className="st-rs-footer-info">
            Menampilkan {startItem}–{endItem} dari {matchedCount} transaksi
          </span>

          <div className="st-rs-pagination">
            <button
              type="button"
              className="st-rs-page-btn"
              aria-label="Halaman sebelumnya"
              disabled={safeCurrentPage === 1}
              onClick={() =>
                setCurrentPage((p) => Math.max(1, p - 1))
              }
            >
              <ChevronLeft size={14} />
            </button>

            {pageNumbers.map((num, index) => (
              <Fragment key={num}>
                {index === 0 && num > 2 && (
                  <>
                    <button
                      type="button"
                      className="st-rs-page-btn"
                      onClick={() => setCurrentPage(1)}
                    >
                      1
                    </button>
                    <span className="st-rs-page-ellipsis">...</span>
                  </>
                )}

                {index > 0 && num - pageNumbers[index - 1] > 1 && (
                  <span className="st-rs-page-ellipsis">...</span>
                )}

                <button
                  type="button"
                  className={`st-rs-page-btn ${
                    safeCurrentPage === num ? 'is-active' : ''
                  }`}
                  onClick={() => setCurrentPage(num)}
                >
                  {num}
                </button>
              </Fragment>
            ))}

            {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
              <span className="st-rs-page-ellipsis">...</span>
            )}

            {pageNumbers[pageNumbers.length - 1] < totalPages && (
              <button
                type="button"
                className={`st-rs-page-btn ${
                  safeCurrentPage === totalPages ? 'is-active' : ''
                }`}
                onClick={() => setCurrentPage(totalPages)}
              >
                {totalPages}
              </button>
            )}

            <button
              type="button"
              className="st-rs-page-btn"
              aria-label="Halaman berikutnya"
              disabled={safeCurrentPage === totalPages}
              onClick={() =>
                setCurrentPage((p) => Math.min(totalPages, p + 1))
              }
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}