import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload,
  Search,
  Tag,
  AlertTriangle,
  CalendarClock,
  Calendar,
  CheckCircle2,
  Check,
  ArrowRight,
  Plus,
  History,
} from 'lucide-react';
import Topbar from '../../components/Topbar/Topbar';
import Button from '../../components/Button/Button';
import OverlayModal from '../../components/OverlayModal/OverlayModal';
import { api } from '../../services/api';
import {
  dashboardSummary,
  dashboardNeedsAttention,
  fetchBarangKeluarData,
} from '../../data/dummyInventory';
import './BarangKeluarPage.css';

const keteranganOptions = [
  { id: 'Terjual', label: 'Terjual', icon: Tag },
  { id: 'Rusak', label: 'Rusak', icon: AlertTriangle },
  { id: 'Kadaluwarsa', label: 'Kadaluwarsa', icon: CalendarClock },
];

const emptyBarangKeluarForm = {
  selectedId: '',
  reason: 'Terjual',
  quantity: '',
  exitDate: '',
  note: '',
};

export default function BarangKeluarPage() {
  const navigate = useNavigate();

// ✅ Ganti baris 45–88 menjadi:
const [catalog, setCatalog] = useState([]);
const [batchesByProduct, setBatchesByProduct] = useState({});
const [formState, setFormState] = useState(emptyBarangKeluarForm);
const [todayTransactions, setTodayTransactions] = useState([]);
const [topbarSearch, setTopbarSearch] = useState('');
const [savedNotice, setSavedNotice] = useState('');
const [savedReceipt, setSavedReceipt] = useState(null);

const reloadBarangKeluar = async () => {
  try {
    const res = await fetchBarangKeluarData();
    setCatalog(res.catalog);
    setBatchesByProduct(res.batchesByProduct);
    setTodayTransactions(res.todayTransactions);
  } catch (err) {
    console.error('Gagal memuat data barang keluar:', err.message);
  }
};

useEffect(() => {
  reloadBarangKeluar();
}, []);

const selectedProduct = useMemo(() => {
  if (!formState.selectedId) return null;
  return (
    catalog.find((entry) => entry.id === formState.selectedId) || null
  );
}, [catalog, formState.selectedId]);

const batchInfo = useMemo(() => {
  if (!selectedProduct) {
    return { priorityLabel: '', batches: [] };
  }
  const preset = batchesByProduct[selectedProduct.id];
  if (preset) {
    return preset;
  }
  return {
    priorityLabel: 'Batch #1',
    batches: [
      {
        id: `DEF-${selectedProduct.id}-1`,
        title: 'Batch #1',
        meta: `${selectedProduct.stock} ${selectedProduct.unit} · exp. ${selectedProduct.expiryDate}`,
        quantity: selectedProduct.stock,
        isPriority: true,
      },
    ],
  };
}, [selectedProduct, batchesByProduct]);
  const numericQty = Math.max(0, Number(formState.quantity) || 0);
  const currentStock = selectedProduct ? selectedProduct.stock : 0;
  const isInsufficient = Boolean(selectedProduct) && numericQty > currentStock;
  const remainingStock = selectedProduct
    ? Math.max(0, currentStock - numericQty)
    : 0;
  const displayUnit = selectedProduct ? selectedProduct.unit : 'unit';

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


  const handleResetForm = () => {
    setFormState(emptyBarangKeluarForm);
    setSavedNotice('');
  };

const handleSubmitStockOut = async (event) => {
  event.preventDefault();
  if (!selectedProduct || numericQty <= 0 || isInsufficient) return;

  const nextStock = currentStock - numericQty;
  const combinedNote = formState.note.trim()
    ? `${formState.reason} - ${formState.note.trim()}`
    : formState.reason;

  try {
    await api.stockOut({
      productId: selectedProduct.dbId || selectedProduct.id,
      quantity: numericQty,
      reason: formState.reason,
      exitDate: formState.exitDate || undefined,
      note: combinedNote,
    });

    await reloadBarangKeluar();

    setSavedNotice(
      `${selectedProduct.name} (-${numericQty} ${selectedProduct.unit}) berhasil dicatat.`
    );
    setSavedReceipt({
      productName: selectedProduct.name,
      reason: formState.reason,
      removedText: `-${numericQty} ${selectedProduct.unit}`,
      remainingText: `${nextStock} ${selectedProduct.unit}`,
    });
    setFormState(emptyBarangKeluarForm);
  } catch (err) {
    alert(`Gagal menyimpan barang keluar: ${err.message}`);
  }
};
  return (
    <section className="st-page st-bk-page">
      <Topbar
        title="Barang Keluar"
        subtitle="Catat barang terjual, rusak, atau ditarik karena kadaluwarsa"
        searchValue={topbarSearch}
        onSearchChange={(event) => {
          const val = event.target.value;
          setTopbarSearch(val);
          if (val.trim()) {
            navigate('/data-barang');
          }
        }}
        dateLabel={dashboardSummary.topbarDateLabel}
        notifications={notifications}
      />

      <div className="st-bk-grid">
        <div className="st-bk-form-card">
          <div className="st-bk-card-top">
            <span className="st-bk-card-icon" aria-hidden="true">
              <Upload size={18} />
            </span>
            <div className="st-bk-card-titles">
              <h2 className="st-bk-card-title">Form Barang Keluar</h2>
              <p className="st-bk-card-subtitle">
                Stok berkurang otomatis dan tersimpan sebagai riwayat
              </p>
            </div>
          </div>

          <form className="st-bk-form" onSubmit={handleSubmitStockOut}>
            <div className="st-bk-step-block">
              <div className="st-bk-step-header">
                <span className="st-bk-step-num" aria-hidden="true">
                  1
                </span>
                <h3 className="st-bk-step-title">Barang &amp; keterangan</h3>
              </div>

              <div className="st-bk-field">
                <label htmlFor="bk-select-barang">Pilih Barang</label>
                <div className="st-bk-input-icon-wrap">
                  <Search size={15} className="st-bk-input-leading-icon" />
                  <select
                    id="bk-select-barang"
                    value={formState.selectedId}
                    onChange={(e) => {
                      setFormState((prev) => ({
                        ...prev,
                        selectedId: e.target.value,
                      }));
                      setSavedNotice('');
                    }}
                    className="st-bk-select-with-icon"
                    required
                  >
                    <option value="">
                      Pilih barang
                    </option>
                    {catalog.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} · {item.code}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="st-bk-field">
                <span className="st-bk-field-label">Keterangan</span>
                <div
                  className="st-bk-segmented"
                  role="group"
                  aria-label="Keterangan barang keluar"
                >
                  {keteranganOptions.map((opt) => {
                    const IconComp = opt.icon;
                    const active = formState.reason === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        className={`st-bk-seg-btn ${active ? 'is-active' : ''}`}
                        onClick={() =>
                          setFormState((prev) => ({ ...prev, reason: opt.id }))
                        }
                      >
                        <IconComp size={14} />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="st-bk-step-block">
              <div className="st-bk-step-header">
                <span className="st-bk-step-num" aria-hidden="true">
                  2
                </span>
                <h3 className="st-bk-step-title">Jumlah &amp; tanggal</h3>
              </div>

              <div className="st-bk-row-2">
                <div className="st-bk-field">
                  <label htmlFor="bk-jumlah-keluar">Jumlah Keluar</label>
                  <input
                    id="bk-jumlah-keluar"
                    type="number"
                    min="1"
                    value={formState.quantity}
                    onChange={(e) => {
                      setFormState((prev) => ({
                        ...prev,
                        quantity: e.target.value,
                      }));
                      setSavedNotice('');
                    }}
                    placeholder="Contoh: 6"
                    className="st-bk-input"
                    required
                  />
                </div>

                <div className="st-bk-field">
                  <label htmlFor="bk-tanggal-keluar">Tanggal Keluar</label>
                  <div className="st-bk-input-icon-wrap">
                    <Calendar size={14} className="st-bk-input-leading-icon" />
                    <input
                      id="bk-tanggal-keluar"
                      type="date"
                      value={formState.exitDate}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          exitDate: e.target.value,
                        }))
                      }
                      className="st-bk-input-with-icon"
                    />
                  </div>
                </div>
              </div>

              <div className="st-bk-stock-comparison">
                <div className="st-bk-stock-col">
                  <span className="st-bk-stock-caption">Stok sekarang</span>
                  <div className="st-bk-stock-num-group">
                    <strong className="st-bk-stock-current">
                      {currentStock}
                    </strong>
                    <span className="st-bk-stock-unit">{displayUnit}</span>
                  </div>
                </div>

                <span className="st-bk-delta-pill">
                  <ArrowRight size={11} />
                  <span>-{numericQty}</span>
                </span>

                <div className="st-bk-stock-col is-right">
                  <span className="st-bk-stock-caption">Sisa setelah dicatat</span>
                  <div className="st-bk-stock-num-group">
                    <strong
                      className={`st-bk-stock-next ${
                        isInsufficient ? 'is-danger' : ''
                      }`}
                    >
                      {remainingStock}
                    </strong>
                    <span className="st-bk-stock-unit">{displayUnit}</span>
                  </div>
                </div>
              </div>

              <div
                className={`st-bk-stock-status-banner ${
                  isInsufficient ? 'is-error' : ''
                }`}
                role="status"
              >
                <CheckCircle2
                  size={15}
                  className="st-bk-stock-status-icon"
                />
                <div className="st-bk-stock-status-text">
                  <strong>
                    {!selectedProduct
                      ? 'Menunggu pemilihan barang'
                      : isInsufficient
                        ? 'Stok tidak mencukupi'
                        : 'Stok mencukupi'}
                  </strong>
                  <p>
                    {!selectedProduct
                      ? 'Pilih barang terlebih dahulu untuk melihat ketersediaan stok dan prioritas batch.'
                      : isInsufficient
                        ? `Jumlah keluar melebihi stok tersedia (${currentStock} ${selectedProduct.unit}).`
                        : `Sistem mengurangi stok dari batch dengan tanggal kadaluwarsa paling dekat (${batchInfo.priorityLabel}).`}
                  </p>
                </div>
              </div>
            </div>

            <div className="st-bk-field">
              <label htmlFor="bk-catatan">Catatan (opsional)</label>
              <input
                id="bk-catatan"
                type="text"
                value={formState.note}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, note: e.target.value }))
                }
                placeholder="Contoh: Pembelian warung Bu Sari"
                className="st-bk-input"
              />
            </div>

            {savedNotice && (
              <div className="st-bk-saved-banner" role="status">
                {savedNotice}
              </div>
            )}

            <div className="st-bk-form-footer">
              <Button
                type="button"
                className="st-bk-cancel-btn"
                onClick={handleResetForm}
              >
                Batal
              </Button>
              <Button
                type="submit"
                className="st-bk-submit-btn"
                disabled={!selectedProduct || isInsufficient}
              >
                <Check size={14} />
                <span>Simpan Barang Keluar</span>
              </Button>
            </div>
          </form>
        </div>

        <div className="st-bk-side-column">
          <div className="st-bk-batch-card">
            <div className="st-bk-side-header">
              <h3 className="st-bk-side-title">Keluarkan lebih dulu</h3>
              <p className="st-bk-side-subtitle">
                {selectedProduct
                  ? `Batch ${selectedProduct.name} menurut kadaluwarsa`
                  : 'Pilih barang untuk melihat urutan batch'}
              </p>
            </div>

            {batchInfo.batches.length > 0 && (
              <div className="st-bk-batch-list">
                {batchInfo.batches.map((b) => (
                  <div
                    key={b.id}
                    className={`st-bk-batch-item ${
                      b.isPriority ? 'is-priority' : ''
                    }`}
                  >
                    <div className="st-bk-batch-item-text">
                      <strong className="st-bk-batch-title">{b.title}</strong>
                      <span className="st-bk-batch-meta">{b.meta}</span>
                    </div>
                    {b.isPriority && (
                      <span className="st-bk-priority-pill">Prioritas</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="st-bk-today-card">
            <div className="st-bk-side-header">
              <h3 className="st-bk-side-title">Keluar Hari Ini</h3>
              <p className="st-bk-side-subtitle">
                {todayTransactions.length} transaksi
              </p>
            </div>

            <ul className="st-bk-today-list">
              {todayTransactions.map((trx) => (
                <li key={trx.id} className="st-bk-today-item">
                  <span className="st-bk-today-icon" aria-hidden="true">
                    <Upload size={14} />
                  </span>
                  <div className="st-bk-today-info">
                    <strong className="st-bk-today-name">{trx.name}</strong>
                    <span className="st-bk-today-meta">{trx.meta}</span>
                  </div>
                  <strong
                    className={`st-bk-today-delta ${
                      trx.tone === 'red' ? 'is-red' : 'is-violet'
                    }`}
                  >
                    {trx.delta}
                  </strong>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <OverlayModal
        isOpen={Boolean(savedReceipt)}
        onClose={() => setSavedReceipt(null)}
        hideHeader
        maxWidth={430}
      >
        {savedReceipt && (
          <div className="st-bk-success-popup">
            <div className="st-bk-success-check" aria-hidden="true">
              <Check size={20} />
            </div>
            <h3 className="st-bk-success-title">Barang keluar tersimpan</h3>
            <p className="st-bk-success-desc">
              Stok berkurang dari batch kadaluwarsa terdekat.
            </p>

            <div className="st-bk-success-summary">
              <div className="st-bk-success-row">
                <span>Barang</span>
                <strong>{savedReceipt.productName}</strong>
              </div>
              <div className="st-bk-success-row">
                <span>Keterangan</span>
                <strong>{savedReceipt.reason}</strong>
              </div>
              <div className="st-bk-success-row">
                <span>Jumlah keluar</span>
                <strong className="is-violet">{savedReceipt.removedText}</strong>
              </div>
              <div className="st-bk-success-row">
                <span>Sisa stok</span>
                <strong className="is-green">
                  {savedReceipt.remainingText}
                </strong>
              </div>
            </div>

            <div className="st-bk-success-actions">
              <Button
                type="button"
                className="st-bk-success-again"
                onClick={() => setSavedReceipt(null)}
              >
                <Plus size={14} />
                <span>Catat Lagi</span>
              </Button>
              <Button
                type="button"
                className="st-bk-success-history"
                onClick={() => {
                  setSavedReceipt(null);
                  navigate('/riwayat-stok');
                }}
              >
                <History size={14} />
                <span>Lihat Riwayat</span>
              </Button>
            </div>
          </div>
        )}
      </OverlayModal>
    </section>
  );
}