import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  CalendarClock,
  AlertTriangle,
  Info,
  Package,
  Eye,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Topbar from '../../components/Topbar/Topbar';
import Button from '../../components/Button/Button';
import StatusBadge from '../../components/StatusBadge/StatusBadge';
import OverlayModal from '../../components/OverlayModal/OverlayModal';
import { api } from '../../services/api';
import {
  dashboardSummary,
  dashboardNeedsAttention,
  kadaluwarsaSummaryCards,
  kadaluwarsaFilterChips,
  fetchKadaluwarsaData,
} from '../../data/dummyInventory';
import './KadaluwarsaPage.css';

const PAGE_SIZE = 10;

function renderSummaryIcon(tone) {
  if (tone === 'green') return <CheckCircle2 size={16} />;
  if (tone === 'amber') return <CalendarClock size={16} />;
  if (tone === 'red') return <AlertTriangle size={16} />;
  return <Info size={16} />;
}

export default function KadaluwarsaPage() {
  const navigate = useNavigate();

  // ✅ Ganti baris 34–42 menjadi:
const [rows, setRows] = useState([]);
const [summaryCards, setSummaryCards] = useState(kadaluwarsaSummaryCards);
const [filterChips, setFilterChips] = useState(kadaluwarsaFilterChips);
const [activeFilter, setActiveFilter] = useState('Semua');
const [searchQuery, setSearchQuery] = useState('');
const [currentPage, setCurrentPage] = useState(1);
const [batchToPull, setBatchToPull] = useState(null);

const reloadKadaluwarsa = async () => {
  try {
    const res = await fetchKadaluwarsaData();
    setRows(res.rows);
    setSummaryCards(res.summaryCards);
    setFilterChips(res.filterChips);
  } catch (err) {
    console.error('Gagal memuat data kadaluwarsa:', err.message);
  }
};

useEffect(() => {
  reloadKadaluwarsa();
}, []);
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


  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return rows.filter((row) => {
      const matchesStatus =
        activeFilter === 'Semua' || row.status === activeFilter;

      const matchesSearch =
        !q ||
        row.name.toLowerCase().includes(q) ||
        row.category.toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [rows, activeFilter, searchQuery]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRows.length / PAGE_SIZE)
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const visibleRows = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * PAGE_SIZE;

    return filteredRows.slice(
      startIndex,
      startIndex + PAGE_SIZE
    );
  }, [filteredRows, safeCurrentPage]);

  const startItem =
    filteredRows.length === 0
      ? 0
      : (safeCurrentPage - 1) * PAGE_SIZE + 1;

  const endItem = Math.min(
    safeCurrentPage * PAGE_SIZE,
    filteredRows.length
  );

  const pageNumbers = useMemo(() => {
    if (totalPages <= 3) {
      return Array.from(
        { length: totalPages },
        (_, index) => index + 1
      );
    }

    if (safeCurrentPage <= 3) {
      return [1, 2, 3];
    }

    if (safeCurrentPage >= totalPages - 2) {
      return [
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }

    return [
      safeCurrentPage - 1,
      safeCurrentPage,
      safeCurrentPage + 1,
    ];
  }, [safeCurrentPage, totalPages]);

const handleConfirmPullBatch = async () => {
  if (!batchToPull) return;

  try {
    await api.stockOut({
      productId: batchToPull.dbProductId,
      batchId: batchToPull.dbId,
      quantity: batchToPull.quantity,
      reason: 'Kadaluwarsa',
      note: 'Kadaluwarsa, ditarik dari rak',
    });
    await reloadKadaluwarsa();
    setBatchToPull(null);
  } catch (err) {
    alert(`Gagal menarik batch kadaluwarsa: ${err.message}`);
  }
};

  return (
    <section className="st-page st-kd-page">
      <Topbar
        title="Pemantauan Kadaluwarsa"
        subtitle="Status setiap batch barang berdasarkan tanggal kadaluwarsa"
        searchValue={searchQuery}
        onSearchChange={(e) => {
          setSearchQuery(e.target.value);
          setCurrentPage(1);
        }}
        dateLabel={dashboardSummary.topbarDateLabel}
        notifications={notifications}
      />

      <div className="st-kd-summary-grid">
        {summaryCards.map((card) => (
          <div
            key={card.id}
            className="st-kd-summary-card"
            onClick={() => {
              setActiveFilter((prev) =>
                prev === card.id ? 'Semua' : card.id
              );
              setCurrentPage(1);
            }}
          >
            <div className="st-kd-summary-top">
              <div className="st-kd-summary-left">
                <span
                  className={`st-kd-summary-icon is-${card.tone}`}
                  aria-hidden="true"
                >
                  {renderSummaryIcon(card.tone)}
                </span>
                <span className="st-kd-summary-label">
                  {card.label}
                </span>
              </div>

              <svg
                className={`st-kd-sparkline is-${card.tone}`}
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
                  points={card.points}
                />
              </svg>
            </div>

            <strong className="st-kd-summary-value">
              {card.count}
            </strong>
          </div>
        ))}
      </div>

      <div className="st-kd-table-card">
        <div className="st-kd-card-header">
          <h2 className="st-kd-card-title">Daftar Batch Barang</h2>
          <p className="st-kd-card-subtitle">
            Diurutkan dari tanggal kadaluwarsa terdekat
          </p>
        </div>

        <div className="st-kd-toolbar">
          <div className="st-kd-chips">
            {filterChips.map((chip) => {
              const isActive = activeFilter === chip.id;

              return (
                <button
                  key={chip.id}
                  type="button"
                  className={`st-kd-chip ${isActive ? 'is-active' : ''}`}
                  onClick={() => {
                    setActiveFilter(chip.id);
                    setCurrentPage(1);
                  }}
                >
                  <span>{chip.label}</span>
                  <span className="st-kd-chip-count">
                    {chip.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="st-kd-rule-note">
            <Info size={13} className="st-kd-rule-icon" />
            <span>Mendekati (kurang dari 30 hari)</span>
          </div>
        </div>

        <div className="st-kd-table-scroll">
          <table className="st-kd-table">
            <thead>
              <tr>
                <th>Barang</th>
                <th>Masuk</th>
                <th>Jumlah</th>
                <th>Kadaluwarsa</th>
                <th>Sisa Waktu</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <div className="st-kd-product-cell">
                      <span className="st-kd-product-thumb" aria-hidden="true">
                        <Package size={15} />
                      </span>
                      <div className="st-kd-product-info">
                        <strong className="st-kd-product-name">
                          {row.name}
                        </strong>
                        <span className="st-kd-product-cat">
                          {row.category}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="st-kd-muted-cell">
                    {row.entryDate}
                  </td>
                  <td className="st-kd-qty-cell">
                    {row.quantity} {row.unit}
                  </td>
                  <td
                    className={
                      row.expiryDate === 'Tidak tertera'
                        ? 'st-kd-muted-cell'
                        : 'st-kd-date-cell'
                    }
                  >
                    {row.expiryDate}
                  </td>
                  <td>
                    {row.remainingTone === 'none' ? (
                      <span className="st-kd-muted-cell">
                        {row.remainingText}
                      </span>
                    ) : (
                      <div className="st-kd-remaining-wrap">
                        <span
                          className={`st-kd-remaining-text is-${row.remainingTone}`}
                        >
                          {row.remainingText}
                        </span>
                        <span className="st-kd-progress-track">
                          <span
                            className={`st-kd-progress-fill is-${row.remainingTone}`}
                            style={{
                              width: `${row.progressPercent}%`,
                            }}
                          />
                        </span>
                      </div>
                    )}
                  </td>
                  <td>
                    <StatusBadge label={row.status} />
                  </td>
                  <td>
                    {row.status === 'Kadaluwarsa' ? (
                      <button
                        type="button"
                        className="st-kd-pull-btn"
                        onClick={() => setBatchToPull(row)}
                      >
                        Tarik
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="st-kd-view-btn"
                        aria-label={`Lihat detail ${row.name}`}
                        onClick={() =>
                          navigate(`/data-barang/${row.productId}`)
                        }
                      >
                        <Eye size={14} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}

              {visibleRows.length === 0 && (
                <tr>
                  <td colSpan="7" className="st-kd-muted-cell">
                    Tidak ada data batch yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="st-kd-footer">
          <span className="st-kd-footer-info">
            Menampilkan {startItem}–{endItem} dari {filteredRows.length} batch
          </span>

          <div className="st-kd-pagination">
            <button
              type="button"
              className="st-kd-page-btn"
              aria-label="Halaman sebelumnya"
              disabled={safeCurrentPage === 1}
              onClick={() =>
                setCurrentPage((p) => Math.max(1, p - 1))
              }
            >
              <ChevronLeft size={14} />
            </button>

            {pageNumbers.map((num) => (
              <button
                key={num}
                type="button"
                className={`st-kd-page-btn ${
                  safeCurrentPage === num ? 'is-active' : ''
                }`}
                onClick={() => setCurrentPage(num)}
              >
                {num}
              </button>
            ))}

            {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
              <>
                <span className="st-kd-page-ellipsis">...</span>

                <button
                  type="button"
                  className="st-kd-page-btn"
                  onClick={() => setCurrentPage(totalPages)}
                >
                  {totalPages}
                </button>
              </>
            )}

            <button
              type="button"
              className="st-kd-page-btn"
              aria-label="Halaman berikutnya"
              disabled={safeCurrentPage === totalPages}
              onClick={() =>
                setCurrentPage((p) => Math.min(totalPages, p + 1))
              }
            >
              <ChevronRight size={30} />
            </button>
          </div>
        </div>
      </div>

      <OverlayModal
        isOpen={Boolean(batchToPull)}
        onClose={() => setBatchToPull(null)}
        hideHeader
        maxWidth={430}
      >
        {batchToPull && (
          <div className="st-kd-pull-dialog">
            <div className="st-kd-pull-icon-wrap" aria-hidden="true">
              <AlertTriangle size={20} />
            </div>
            <h3 className="st-kd-pull-title">
              Tarik {batchToPull.name}?
            </h3>
            <p className="st-kd-pull-desc">
              Batch kadaluwarsa sebanyak {batchToPull.quantity}{' '}
              {batchToPull.unit} akan ditarik dari stok rak.
            </p>
            <div className="st-kd-pull-actions">
              <Button
                type="button"
                className="st-kd-pull-cancel"
                onClick={() => setBatchToPull(null)}
              >
                Batal
              </Button>
              <Button
                type="button"
                className="st-kd-pull-confirm"
                onClick={handleConfirmPullBatch}
              >
                Ya, Tarik
              </Button>
            </div>
          </div>
        )}
      </OverlayModal>
    </section>
  );
}