import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronRight,
  Package,
  Pencil,
  Trash2,
  AlertCircle,
  Download,
  Upload,
  Check,
} from 'lucide-react';
import Topbar from '../../components/Topbar/Topbar';
import Button from '../../components/Button/Button';
import StatusBadge from '../../components/StatusBadge/StatusBadge';
import OverlayModal from '../../components/OverlayModal/OverlayModal';
import { productsApi, stockApi } from '../../api/inventoryApi';
import './DetailBarangPage.css';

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

const dataBarangCategories = [
  'Beras & Tepung',
  'Makanan Instan',
  'Minyak & Gula',
  'Minuman',
  'Bumbu Dapur',
  'Susu & Roti',
];

export default function DetailBarangPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [itemData, setItemData] = useState({
    id: id || '',
    code: id || '',
    name: 'Memuat...',
    category: '-',
    stock: 0,
    unit: 'pcs',
    expiryDate: '-',
    status: 'Aman',
  });
  const [detailState, setDetailState] = useState({
    lastInDate: '-',
    warningNote: '',
    batches: [],
    history: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [topbarSearch, setTopbarSearch] = useState('');

  const [modalType, setModalType] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    code: '',
    category: '',
    unit: '',
    stock: '0',
  });
  const [stockQty, setStockQty] = useState('');
  const [stockExpiry, setStockExpiry] = useState('');

  const loadDetail = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setErrorMessage('');
    try {
      const data = await productsApi.getDetail(id);
      if (data?.product) {
        setItemData(data.product);
        setEditForm({
          name: data.product.name,
          code: data.product.code,
          category: data.product.category,
          unit: data.product.unit,
          stock: String(data.product.stock),
        });
      }
      setDetailState({
        lastInDate: data?.lastInDate || '-',
        warningNote: data?.warningNote || '',
        batches: data?.batches || [],
        history: data?.history || [],
      });
    } catch (error) {
      setErrorMessage(error.message || 'Gagal memuat detail barang.');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const openEditModal = () => {
    setEditForm({
      name: itemData.name,
      code: itemData.code,
      category: itemData.category,
      unit: itemData.unit,
      stock: String(itemData.stock),
    });
    setModalType('edit');
  };

  const openStockModal = (direction) => {
    setStockQty('');
    setStockExpiry('');
    setModalType(direction === 'in' ? 'stock-in' : 'stock-out');
  };

  const closeModal = () => {
    setModalType(null);
  };

  const handleSaveEdit = async (event) => {
    event.preventDefault();
    const trimmedName = editForm.name.trim();
    if (!trimmedName) return;

    setErrorMessage('');
    try {
      await productsApi.update(itemData.id, {
        name: trimmedName,
        code: editForm.code.trim() || itemData.code,
        category: editForm.category || itemData.category,
        unit: editForm.unit || itemData.unit,
      });
      await loadDetail();
      closeModal();
    } catch (error) {
      setErrorMessage(error.message || 'Gagal memperbarui barang.');
    }
  };

  const handleConfirmDelete = async () => {
    setErrorMessage('');
    try {
      await productsApi.remove(itemData.id);
      closeModal();
      navigate('/data-barang');
    } catch (error) {
      setErrorMessage(error.message || 'Gagal menghapus barang.');
    }
  };

  const handleSaveStockMovement = async (event) => {
    event.preventDefault();
    const qty = Math.max(1, Number(stockQty) || 0);
    if (qty <= 0) return;

    setErrorMessage('');
    try {
      if (modalType === 'stock-in') {
        await stockApi.recordIn({
          productId: itemData.id,
          quantity: qty,
          expiryDate: stockExpiry.trim() || null,
          hasNoExpiry: !stockExpiry.trim(),
        });
      } else {
        await stockApi.recordOut({
          productId: itemData.id,
          quantity: qty,
          reason: 'Terjual',
        });
      }
      await loadDetail();
      closeModal();
    } catch (error) {
      setErrorMessage(error.message || 'Gagal mencatat mutasi stok.');
    }
  };

  const activeBatchCount = detailState.batches.length;

  return (
    <section className="st-page st-dt-page">
      <Topbar
        title="Detail Barang"
        subtitle="Informasi stok, batch, dan riwayat satu barang"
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
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '13px',
          }}
          role="alert"
        >
          <span>{errorMessage}</span>
          <Button type="button" onClick={loadDetail}>
            Coba lagi
          </Button>
        </div>
      )}

      {isLoading && (
        <p style={{ margin: '0 0 12px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
          Memuat detail barang...
        </p>
      )}

      <div className="st-dt-breadcrumb">
        <button
          type="button"
          className="st-dt-back-btn"
          aria-label="Kembali ke Data Barang"
          onClick={() => navigate('/data-barang')}
        >
          <ArrowLeft size={14} />
        </button>
        <button
          type="button"
          className="st-dt-breadcrumb-link"
          onClick={() => navigate('/data-barang')}
        >
          Data Barang
        </button>
        <ChevronRight size={13} className="st-dt-breadcrumb-sep" />
        <span className="st-dt-breadcrumb-current">{itemData.name}</span>
      </div>

      <div className="st-dt-summary-card">
        <div className="st-dt-summary-top">
          <div className="st-dt-summary-identity">
            <span className="st-dt-product-badge" aria-hidden="true">
              <Package size={22} />
            </span>
            <div className="st-dt-identity-text">
              <div className="st-dt-title-row">
                <h2 className="st-dt-product-title">{itemData.name}</h2>
                <StatusBadge label={itemData.status} />
              </div>
              <p className="st-dt-product-meta">
                {itemData.code} · {itemData.category} · satuan {itemData.unit}
              </p>
            </div>
          </div>

          <div className="st-dt-summary-actions">
            <Button
              type="button"
              className="st-dt-edit-btn"
              onClick={openEditModal}
            >
              <Pencil size={13} />
              <span>Edit</span>
            </Button>
            <Button
              type="button"
              className="st-dt-delete-btn"
              onClick={() => setModalType('delete')}
            >
              <Trash2 size={13} />
              <span>Hapus</span>
            </Button>
          </div>
        </div>

        <div className="st-dt-metrics-strip">
          <div className="st-dt-metric-box">
            <span className="st-dt-metric-label">Total Stok</span>
            <strong className="st-dt-metric-value">
              {itemData.stock} {itemData.unit}
            </strong>
          </div>

          <div className="st-dt-metric-box">
            <span className="st-dt-metric-label">Batch Aktif</span>
            <strong className="st-dt-metric-value">{activeBatchCount} batch</strong>
          </div>

          <div className="st-dt-metric-box">
            <span className="st-dt-metric-label">Kadaluwarsa Terdekat</span>
            <strong
              className={`st-dt-metric-value ${
                itemData.status === 'Mendekati' ? 'is-warning' : ''
              }`}
            >
              {itemData.expiryDate}
            </strong>
          </div>

          <div className="st-dt-metric-box">
            <span className="st-dt-metric-label">Terakhir Masuk</span>
            <strong className="st-dt-metric-value">{detailState.lastInDate}</strong>
          </div>
        </div>
      </div>

      <div className="st-dt-body-grid">
        <div className="st-dt-batch-card">
          <div className="st-dt-card-head">
            <h3 className="st-dt-card-title">Daftar Batch</h3>
            <p className="st-dt-card-subtitle">
              Stok dikeluarkan dari batch kadaluwarsa terdekat lebih dulu
            </p>
          </div>

          <div className="st-dt-table-scroll">
            <table className="st-dt-table">
              <thead>
                <tr>
                  <th>Batch</th>
                  <th>Masuk</th>
                  <th>Jumlah</th>
                  <th>Kadaluwarsa</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {detailState.batches.map((batch) => (
                  <tr key={batch.id}>
                    <td className="st-dt-batch-label">{batch.label}</td>
                    <td className="st-dt-batch-muted">{batch.entryDate}</td>
                    <td className="st-dt-batch-qty">
                      {batch.quantity} {batch.unit}
                    </td>
                    <td
                      className={`st-dt-batch-expiry ${
                        batch.isExpiryHighlight ? 'is-warning' : ''
                      }`}
                    >
                      {batch.expiryDate}
                    </td>
                    <td>
                      <StatusBadge label={batch.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {detailState.warningNote && (
            <div className="st-dt-batch-warning" role="status">
              <AlertCircle size={14} className="st-dt-batch-warning-icon" />
              <span>{detailState.warningNote}</span>
            </div>
          )}
        </div>

        <div className="st-dt-side-column">
          <div className="st-dt-side-card">
            <h3 className="st-dt-side-title">Aksi cepat</h3>
            <div className="st-dt-quick-actions">
              <Button
                type="button"
                className="st-dt-stock-in-btn"
                onClick={() => openStockModal('in')}
              >
                <Download size={14} />
                <span>Catat Barang Masuk</span>
              </Button>
              <Button
                type="button"
                className="st-dt-stock-out-btn"
                onClick={() => openStockModal('out')}
              >
                <Upload size={14} />
                <span>Catat Barang Keluar</span>
              </Button>
            </div>
          </div>

          <div className="st-dt-side-card">
            <h3 className="st-dt-side-title">Riwayat Barang Ini</h3>
            <ul className="st-dt-history-list">
              {detailState.history.map((entry) => {
                const isIn = entry.direction === 'in';
                return (
                  <li key={entry.id} className="st-dt-history-item">
                    <span
                      className={`st-dt-history-icon ${
                        isIn ? 'is-in' : 'is-out'
                      }`}
                      aria-hidden="true"
                    >
                      {isIn ? <Download size={12} /> : <Upload size={12} />}
                    </span>
                    <div className="st-dt-history-content">
                      <strong
                        className={`st-dt-history-delta ${
                          isIn ? 'is-in' : 'is-out'
                        }`}
                      >
                        {entry.deltaText}
                      </strong>
                      <span className="st-dt-history-meta">
                        {entry.timestamp} · {entry.note}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      <OverlayModal
        isOpen={modalType === 'edit'}
        onClose={closeModal}
        title="Edit Data Barang"
        subtitle={`Perbarui informasi ${itemData.name}`}
        icon={<Pencil size={17} />}
        iconTone="blue"
        maxWidth={540}
      >
        <form className="st-dt-modal-form" onSubmit={handleSaveEdit}>
          <div className="st-dt-modal-field">
            <label htmlFor="dt-edit-name">Nama Barang</label>
            <input
              id="dt-edit-name"
              type="text"
              value={editForm.name}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, name: e.target.value }))
              }
              required
            />
          </div>

          <div className="st-dt-modal-row">
            <div className="st-dt-modal-field">
              <label htmlFor="dt-edit-category">Kategori</label>
              <select
                id="dt-edit-category"
                value={editForm.category}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, category: e.target.value }))
                }
              >
                {dataBarangCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="st-dt-modal-field">
              <label htmlFor="dt-edit-code">Kode Barang</label>
              <input
                id="dt-edit-code"
                type="text"
                value={editForm.code}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, code: e.target.value }))
                }
                required
              />
            </div>
          </div>

          <div className="st-dt-modal-row">
            <div className="st-dt-modal-field">
              <label htmlFor="dt-edit-unit">Satuan</label>
              <select
                id="dt-edit-unit"
                value={editForm.unit}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, unit: e.target.value }))
                }
              >
                {satuanOptions.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>

            <div className="st-dt-modal-field">
              <label htmlFor="dt-edit-stock">Stok Saat Ini</label>
              <input
                id="dt-edit-stock"
                type="number"
                min="0"
                value={editForm.stock}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, stock: e.target.value }))
                }
                required
              />
            </div>
          </div>

          <div className="st-dt-modal-actions">
            <Button
              type="button"
              className="st-dt-modal-cancel"
              onClick={closeModal}
            >
              Batal
            </Button>
            <Button type="submit" className="st-dt-modal-submit">
              <Check size={14} />
              <span>Simpan Perubahan</span>
            </Button>
          </div>
        </form>
      </OverlayModal>

      <OverlayModal
        isOpen={modalType === 'delete'}
        onClose={closeModal}
        hideHeader
        maxWidth={440}
      >
        <div className="st-dt-delete-dialog">
          <div className="st-dt-delete-icon-wrap" aria-hidden="true">
            <Trash2 size={22} />
          </div>
          <h3 className="st-dt-delete-title">Hapus {itemData.name}?</h3>
          <p className="st-dt-delete-desc">
            Data barang dan {activeBatchCount} batch stoknya akan dihapus.
            <br />
            Riwayat transaksi tetap tersimpan.
          </p>
          <div className="st-dt-delete-actions">
            <Button
              type="button"
              className="st-dt-delete-cancel"
              onClick={closeModal}
            >
              Batal
            </Button>
            <Button
              type="button"
              className="st-dt-delete-confirm"
              onClick={handleConfirmDelete}
            >
              <Trash2 size={14} />
              <span>Ya, Hapus</span>
            </Button>
          </div>
        </div>
      </OverlayModal>

      <OverlayModal
        isOpen={modalType === 'stock-in' || modalType === 'stock-out'}
        onClose={closeModal}
        title={
          modalType === 'stock-in' ? 'Catat Barang Masuk' : 'Catat Barang Keluar'
        }
        subtitle={`${itemData.name} (${itemData.code})`}
        icon={
          modalType === 'stock-in' ? (
            <Download size={17} />
          ) : (
            <Upload size={17} />
          )
        }
        iconTone="green"
        maxWidth={440}
      >
        <form className="st-dt-modal-form" onSubmit={handleSaveStockMovement}>
          <div className="st-dt-modal-field">
            <label htmlFor="dt-stock-qty">Jumlah ({itemData.unit})</label>
            <input
              id="dt-stock-qty"
              type="number"
              min="1"
              value={stockQty}
              onChange={(e) => setStockQty(e.target.value)}
              placeholder="Masukkan jumlah"
              required
            />
          </div>

          {modalType === 'stock-in' && (
            <div className="st-dt-modal-field">
              <label htmlFor="dt-stock-expiry">Tanggal Kadaluwarsa Batch</label>
              <input
                id="dt-stock-expiry"
                type="text"
                value={stockExpiry}
                onChange={(e) => setStockExpiry(e.target.value)}
                placeholder="Contoh: 15 Mar 2027"
              />
            </div>
          )}

          <div className="st-dt-modal-actions">
            <Button
              type="button"
              className="st-dt-modal-cancel"
              onClick={closeModal}
            >
              Batal
            </Button>
            <Button type="submit" className="st-dt-modal-submit">
              <Check size={14} />
              <span>Simpan</span>
            </Button>
          </div>
        </form>
      </OverlayModal>
    </section>
  );
}