import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Download,
  Search,
  Calendar,
  AlertTriangle,
  Truck,
  Check,
  Package,
  ArrowRight,
  Plus,
  History,
} from 'lucide-react';
import Topbar from '../../components/Topbar/Topbar';
import Button from '../../components/Button/Button';
import StatusBadge from '../../components/StatusBadge/StatusBadge';
import OverlayModal from '../../components/OverlayModal/OverlayModal';
import { productsApi, stockApi } from '../../api/inventoryApi';
import './BarangMasukPage.css';

const satuanOptions = [
  'bungkus',
  'botol',
  'karung',
  'kaleng',
  'kg',
  'liter',
  'pack',
  'pcs',
];

const monthNamesId = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

function formatDateShortId(isoDateStr) {
  if (!isoDateStr) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDateStr.trim());
  if (!match) return isoDateStr;
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthLabel = monthNamesId[monthIdx] || match[2];
  return `${day} ${monthLabel} ${year}`;
}

function evaluateExpiryStatus(isoExpiryStr, entryIsoStr, noExpiry) {
  if (noExpiry || !isoExpiryStr) {
    return {
      status: 'Tanpa Tanggal',
      daysLeft: null,
      formattedExpiry: 'Tidak tertera',
    };
  }

  const expMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoExpiryStr.trim());
  if (!expMatch) {
    return {
      status: 'Aman',
      daysLeft: null,
      formattedExpiry: formatDateShortId(isoExpiryStr),
    };
  }

  const expDate = new Date(
    Number(expMatch[1]),
    Number(expMatch[2]) - 1,
    Number(expMatch[3])
  );

  const baseMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec((entryIsoStr || '').trim());
  const refDate = baseMatch
    ? new Date(Number(baseMatch[1]), Number(baseMatch[2]) - 1, Number(baseMatch[3]))
    : new Date(2026, 10, 23);

  const diffDays = Math.round((expDate - refDate) / (1000 * 60 * 60 * 24));

  let status = 'Aman';
  if (diffDays < 0) {
    status = 'Kadaluwarsa';
  } else if (diffDays <= 21) {
    status = 'Mendekati';
  }

  return {
    status,
    daysLeft: diffDays,
    formattedExpiry: formatDateShortId(isoExpiryStr),
  };
}

const emptyBarangMasukForm = {
  selectedId: '',
  quantity: '',
  unit: '',
  entryDate: '',
  expiryDate: '',
  noExpiry: false,
  note: '',
};

export default function BarangMasukPage() {
  const navigate = useNavigate();

  const [catalog, setCatalog] = useState([]);
  const [formState, setFormState] = useState(emptyBarangMasukForm);
  const [todayEntries, setTodayEntries] = useState([]);
  const [topbarSearch, setTopbarSearch] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [, setIsSubmitting] = useState(false);
  const [savedReceipt, setSavedReceipt] = useState(null);
  const [batchCount, setBatchCount] = useState(0);

  const loadData = useCallback(async () => {
    setErrorMessage('');
    try {
      const [productsRes, todayRes] = await Promise.all([
        productsApi.list(),
        stockApi.getTodayIn(),
      ]);
      setCatalog(productsRes?.items || []);
      setTodayEntries(Array.isArray(todayRes) ? todayRes : []);
    } catch (error) {
      setErrorMessage(error.message || 'Gagal memuat data barang masuk.');
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedProduct = useMemo(() => {
    if (!formState.selectedId) return null;
    return catalog.find((entry) => entry.id === formState.selectedId) || null;
  }, [catalog, formState.selectedId]);

  useEffect(() => {
    if (!selectedProduct) {
      setBatchCount(0);
      return;
    }
    let active = true;
    productsApi
      .getBatches(selectedProduct.id, true)
      .then((res) => {
        if (active) setBatchCount(Array.isArray(res?.batches) ? res.batches.length : 0);
      })
      .catch(() => {
        if (active) setBatchCount(0);
      });
    return () => {
      active = false;
    };
  }, [selectedProduct]);

  const numericQty = Math.max(0, Number(formState.quantity) || 0);
  const currentStock = selectedProduct ? selectedProduct.stock : 0;
  const projectedStock = selectedProduct ? currentStock + numericQty : 0;
  const displayUnit =
    formState.unit || (selectedProduct ? selectedProduct.unit : 'unit');

  const expiryEval = useMemo(() => {
    if (!selectedProduct) {
      return {
        status: 'Tanpa Tanggal',
        daysLeft: null,
        formattedExpiry: '',
      };
    }
    if (formState.noExpiry || formState.expiryDate) {
      return evaluateExpiryStatus(
        formState.expiryDate,
        formState.entryDate,
        formState.noExpiry
      );
    }
    return {
      status: selectedProduct.status,
      daysLeft: null,
      formattedExpiry: selectedProduct.expiryDate,
    };
  }, [
    selectedProduct,
    formState.expiryDate,
    formState.entryDate,
    formState.noExpiry,
  ]);

  const handleSelectProduct = (event) => {
    const nextId = event.target.value;
    const found = catalog.find((entry) => entry.id === nextId);
    setFormState((prev) => ({
      ...prev,
      selectedId: nextId,
      unit: found ? found.unit : prev.unit,
    }));
    setSavedNotice('');
  };

  const handleResetForm = () => {
    setFormState(emptyBarangMasukForm);
    setSavedNotice('');
  };

  const handleSubmitStockIn = async (event) => {
    event.preventDefault();
    if (!selectedProduct || numericQty <= 0) return;

    const resolvedUnit = formState.unit || selectedProduct.unit;
    const resolvedStatus =
      formState.noExpiry || formState.expiryDate
        ? expiryEval.status
        : selectedProduct.status;

    setIsSubmitting(true);
    setErrorMessage('');
    try {
      const res = await stockApi.recordIn({
        productId: selectedProduct.id,
        quantity: numericQty,
        entryDate: formState.entryDate || null,
        expiryDate: formState.noExpiry ? null : formState.expiryDate || null,
        hasNoExpiry: Boolean(formState.noExpiry),
        note: formState.note || '',
      });

      await loadData();
      setSavedNotice(
        `${selectedProduct.name} (+${numericQty} ${resolvedUnit}) berhasil disimpan.`
      );
      setSavedReceipt({
        productName: selectedProduct.name,
        addedText: `+${numericQty} ${resolvedUnit}`,
        stockAfterText: `${res.endingStock} ${resolvedUnit}`,
        expiryStatus: resolvedStatus,
      });
      setFormState(emptyBarangMasukForm);
    } catch (error) {
      setErrorMessage(error.message || 'Gagal mencatat barang masuk.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="st-page st-bm-page">
      <Topbar
        title="Barang Masuk"
        subtitle="Catat barang yang datang dari supplier beserta tanggal kadaluwarsanya"
        searchValue={topbarSearch}
        onSearchChange={(event) => {
          const val = event.target.value;
          setTopbarSearch(val);
          if (val.trim()) {
            navigate('/data-barang');
          }
        }}
      />

      {errorMessage && (
        <div
          style={{
            marginBottom: '12px',
            padding: '10px 14px',
            borderRadius: '10px',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#991b1b',
            fontSize: '13px',
          }}
          role="alert"
        >
          {errorMessage}
        </div>
      )}

      <div className="st-bm-grid">
        <div className="st-bm-form-card">
          <div className="st-bm-card-top">
            <span className="st-bm-card-icon" aria-hidden="true">
              <Download size={18} />
            </span>
            <div className="st-bm-card-titles">
              <h2 className="st-bm-card-title">Form Barang Masuk</h2>
              <p className="st-bm-card-subtitle">
                Stok bertambah otomatis setelah disimpan
              </p>
            </div>
          </div>

          <form className="st-bm-form" onSubmit={handleSubmitStockIn}>
            <div className="st-bm-step-block">
              <div className="st-bm-step-header">
                <span className="st-bm-step-num" aria-hidden="true">
                  1
                </span>
                <h3 className="st-bm-step-title">Informasi barang</h3>
              </div>

              <div className="st-bm-field">
                <label htmlFor="bm-select-barang">Pilih Barang</label>
                <div className="st-bm-input-icon-wrap">
                  <Search size={15} className="st-bm-input-leading-icon" />
                  <select
                    id="bm-select-barang"
                    value={formState.selectedId}
                    onChange={handleSelectProduct}
                    className="st-bm-select-with-icon"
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

              <div className="st-bm-row-2">
                <div className="st-bm-field">
                  <label htmlFor="bm-jumlah-masuk">Jumlah Masuk</label>
                  <input
                    id="bm-jumlah-masuk"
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
                    placeholder="Contoh: 80"
                    className="st-bm-input"
                    required
                  />
                </div>

                <div className="st-bm-field">
                  <label htmlFor="bm-satuan">Satuan</label>
                  <select
                    id="bm-satuan"
                    value={formState.unit}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, unit: e.target.value }))
                    }
                    className="st-bm-select"
                  >
                    <option value="">Pilih satuan (contoh: bungkus)</option>
                    {satuanOptions.map((unitOpt) => (
                      <option key={unitOpt} value={unitOpt}>
                        {unitOpt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="st-bm-step-block">
              <div className="st-bm-step-header">
                <span className="st-bm-step-num" aria-hidden="true">
                  2
                </span>
                <h3 className="st-bm-step-title">Tanggal &amp; kadaluwarsa</h3>
              </div>

              <div className="st-bm-row-2">
                <div className="st-bm-field">
                  <label htmlFor="bm-tanggal-masuk">Tanggal Masuk</label>
                  <div className="st-bm-input-icon-wrap">
                    <Calendar size={14} className="st-bm-input-leading-icon" />
                    <input
                      id="bm-tanggal-masuk"
                      type="date"
                      value={formState.entryDate}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          entryDate: e.target.value,
                        }))
                      }
                      className="st-bm-input-with-icon"
                    />
                  </div>
                </div>

                <div className="st-bm-field">
                  <label htmlFor="bm-tanggal-kadaluwarsa">
                    Tanggal Kadaluwarsa
                  </label>
                  <div className="st-bm-input-icon-wrap">
                    <Calendar size={14} className="st-bm-input-leading-icon" />
                    <input
                      id="bm-tanggal-kadaluwarsa"
                      type="date"
                      value={formState.expiryDate}
                      disabled={formState.noExpiry}
                      onChange={(e) => {
                        setFormState((prev) => ({
                          ...prev,
                          expiryDate: e.target.value,
                        }));
                        setSavedNotice('');
                      }}
                      className="st-bm-input-with-icon is-highlighted"
                    />
                  </div>
                </div>
              </div>

              {!formState.noExpiry &&
                formState.expiryDate &&
                typeof expiryEval.daysLeft === 'number' &&
                expiryEval.daysLeft <= 21 && (
                  <div className="st-bm-expiry-warning" role="status">
                    <AlertTriangle
                      size={15}
                      className="st-bm-expiry-warning-icon"
                    />
                    <div className="st-bm-expiry-warning-text">
                      <strong>
                        {expiryEval.daysLeft < 0
                          ? `Tanggal kadaluwarsa sudah lewat ${Math.abs(
                              expiryEval.daysLeft
                            )} hari`
                          : `Tanggal kadaluwarsa tinggal ${expiryEval.daysLeft} hari lagi`}
                      </strong>
                      <p>
                        Barang ini langsung berstatus Mendekati. Periksa kembali
                        kiriman atau diskusikan dengan supplier sebelum
                        diterima.
                      </p>
                    </div>
                  </div>
                )}

              <label className="st-bm-checkbox-row" htmlFor="bm-no-expiry">
                <input
                  id="bm-no-expiry"
                  type="checkbox"
                  checked={formState.noExpiry}
                  onChange={(e) => {
                    setFormState((prev) => ({
                      ...prev,
                      noExpiry: e.target.checked,
                    }));
                    setSavedNotice('');
                  }}
                />
                <span>Tanggal kadaluwarsa tidak tertera pada kemasan</span>
              </label>
            </div>

            <div className="st-bm-step-block">
              <div className="st-bm-step-header">
                <span className="st-bm-step-num" aria-hidden="true">
                  3
                </span>
                <h3 className="st-bm-step-title">Catatan</h3>
              </div>

              <div className="st-bm-field">
                <label htmlFor="bm-catatan">Catatan (opsional)</label>
                <div className="st-bm-input-icon-wrap">
                  <Truck size={15} className="st-bm-input-leading-icon" />
                  <input
                    id="bm-catatan"
                    type="text"
                    value={formState.note}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, note: e.target.value }))
                    }
                    placeholder="Contoh: Kiriman supplier pagi hari, 2 dus @40 bungkus"
                    className="st-bm-input-with-icon"
                  />
                </div>
              </div>
            </div>

            {savedNotice && (
              <div className="st-bm-saved-banner" role="status">
                {savedNotice}
              </div>
            )}

            <div className="st-bm-form-footer">
              <Button
                type="button"
                className="st-bm-cancel-btn"
                onClick={handleResetForm}
              >
                Batal
              </Button>
              <Button type="submit" className="st-bm-submit-btn">
                <Check size={14} />
                <span>Simpan Barang Masuk</span>
              </Button>
            </div>
          </form>
        </div>

        <div className="st-bm-side-column">
          <div className="st-bm-preview-card">
            <div className="st-bm-preview-header">
              <h3 className="st-bm-side-title">Pratinjau stok</h3>
              <StatusBadge label={expiryEval.status} />
            </div>

            <div className="st-bm-preview-product">
              <span className="st-bm-preview-icon" aria-hidden="true">
                <Package size={18} />
              </span>
              <div className="st-bm-preview-meta">
                <strong className="st-bm-preview-name">
                  {selectedProduct ? selectedProduct.name : 'Belum memilih barang'}
                </strong>
                <span className="st-bm-preview-sub">
                  {selectedProduct
                    ? `${selectedProduct.category} · ${batchCount} batch`
                    : `${batchCount} batch`}
                </span>
              </div>
            </div>

            <div className="st-bm-stock-comparison">
              <div className="st-bm-stock-col">
                <span className="st-bm-stock-caption">Stok sekarang</span>
                <div className="st-bm-stock-num-group">
                  <strong className="st-bm-stock-current">{currentStock}</strong>
                  <span className="st-bm-stock-unit">{displayUnit}</span>
                </div>
              </div>

              <span className="st-bm-delta-pill">
                <ArrowRight size={11} />
                <span>+{numericQty}</span>
              </span>

              <div className="st-bm-stock-col is-right">
                <span className="st-bm-stock-caption">Setelah disimpan</span>
                <div className="st-bm-stock-num-group">
                  <strong className="st-bm-stock-next">{projectedStock}</strong>
                  <span className="st-bm-stock-unit">{displayUnit}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="st-bm-today-card">
            <div className="st-bm-today-header">
              <h3 className="st-bm-side-title">Masuk Hari Ini</h3>
              <p className="st-bm-today-subtitle">
                {todayEntries.length} kiriman dari supplier
              </p>
            </div>

            <ul className="st-bm-today-list">
              {todayEntries.map((entry) => (
                <li key={entry.id} className="st-bm-today-item">
                  <span className="st-bm-today-icon" aria-hidden="true">
                    <Download size={14} />
                  </span>
                  <div className="st-bm-today-info">
                    <strong className="st-bm-today-name">{entry.name}</strong>
                    <span className="st-bm-today-sub">{entry.subtitle}</span>
                  </div>
                  <span className="st-bm-today-time">{entry.time}</span>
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
          <div className="st-bm-success-popup">
            <div className="st-bm-success-check" aria-hidden="true">
              <Check size={20} />
            </div>
            <h3 className="st-bm-success-title">Barang masuk tersimpan</h3>
            <p className="st-bm-success-desc">
              Stok sudah diperbarui otomatis dan tercatat di riwayat.
            </p>

            <div className="st-bm-success-summary">
              <div className="st-bm-success-row">
                <span>Barang</span>
                <strong>{savedReceipt.productName}</strong>
              </div>
              <div className="st-bm-success-row">
                <span>Jumlah masuk</span>
                <strong className="is-blue">{savedReceipt.addedText}</strong>
              </div>
              <div className="st-bm-success-row">
                <span>Stok sekarang</span>
                <strong className="is-green">
                  {savedReceipt.stockAfterText}
                </strong>
              </div>
              <div className="st-bm-success-row">
                <span>Kadaluwarsa</span>
                <StatusBadge label={savedReceipt.expiryStatus} />
              </div>
            </div>

            <div className="st-bm-success-actions">
              <Button
                type="button"
                className="st-bm-success-again"
                onClick={() => setSavedReceipt(null)}
              >
                <Plus size={14} />
                <span>Catat Lagi</span>
              </Button>
              <Button
                type="button"
                className="st-bm-success-history"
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