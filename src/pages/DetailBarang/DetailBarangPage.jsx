import { useEffect, useMemo, useState } from 'react';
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
import {
  dashboardSummary,
  dashboardNeedsAttention,
  dataBarangItems,
  dataBarangDetails,
  dataBarangCategories,
} from '../../data/dummyInventory';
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

function buildInitialDetail(item) {
  const preset = dataBarangDetails[item.id] || dataBarangDetails[item.code];
  if (preset) {
    return {
      lastInDate: preset.lastInDate,
      warningNote: preset.warningNote,
      batches: preset.batches.map((b) => ({ ...b })),
      history: preset.history.map((h) => ({ ...h })),
    };
  }

  return {
    lastInDate: '20 Nov 2026',
    warningNote:
      item.status === 'Mendekati'
        ? `${item.name} mendekati tanggal kadaluwarsa. Jual lebih dulu.`
        : '',
    batches: [
      {
        id: `BATCH-${item.code}-1`,
        label: 'Batch #1',
        entryDate: '20 Nov 2026',
        quantity: item.stock,
        unit: item.unit,
        expiryDate: item.expiryDate,
        isExpiryHighlight: item.status === 'Mendekati',
        status: item.status,
      },
    ],
    history: [
      {
        id: `HIS-${item.code}-1`,
        direction: 'in',
        deltaText: `+${item.stock} ${item.unit}`,
        timestamp: '20 Nov 2026 · 09.00',
        note:
          item.expiryDate && item.expiryDate !== 'Tidak tertera'
            ? `Exp. ${item.expiryDate}`
            : 'Stok awal',
      },
    ],
  };
}

export default function DetailBarangPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const matchedItem = useMemo(() => {
    return (
      dataBarangItems.find((entry) => entry.id === id || entry.code === id) ||
      dataBarangItems[0]
    );
  }, [id]);

  const [itemData, setItemData] = useState(matchedItem);
  const [detailState, setDetailState] = useState(() =>
    buildInitialDetail(matchedItem)
  );
  const [topbarSearch, setTopbarSearch] = useState('');

  const [modalType, setModalType] = useState(null); // 'edit' | 'delete' | 'stock-in' | 'stock-out' | null
  const [editForm, setEditForm] = useState({
    name: matchedItem.name,
    code: matchedItem.code,
    category: matchedItem.category,
    unit: matchedItem.unit,
    stock: String(matchedItem.stock),
  });
  const [stockQty, setStockQty] = useState('');
  const [stockExpiry, setStockExpiry] = useState('');

  useEffect(() => {
    const found =
      dataBarangItems.find((entry) => entry.id === id || entry.code === id) ||
      dataBarangItems[0];
    setItemData(found);
    setDetailState(buildInitialDetail(found));
    setEditForm({
      name: found.name,
      code: found.code,
      category: found.category,
      unit: found.unit,
      stock: String(found.stock),
    });
  }, [id]);

  const notifications = useMemo(
    () =>
      dashboardNeedsAttention.slice(0, 3).map((entry) => ({
        id: entry.id,
        title: entry.name,
        detail: `${entry.remaining} · ${entry.status}`,
      })),
    []
  );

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

  const handleSaveEdit = (event) => {
    event.preventDefault();
    const trimmedName = editForm.name.trim();
    if (!trimmedName) return;

    const updatedStock = Math.max(0, Number(editForm.stock) || 0);
    const updatedUnit = editForm.unit || itemData.unit;

    setItemData((prev) => ({
      ...prev,
      name: trimmedName,
      code: editForm.code.trim() || prev.code,
      category: editForm.category || prev.category,
      unit: updatedUnit,
      stock: updatedStock,
    }));

    setDetailState((prev) => ({
      ...prev,
      batches: prev.batches.map((b) => ({ ...b, unit: updatedUnit })),
    }));

    closeModal();
  };

  const handleConfirmDelete = () => {
    closeModal();
    navigate('/data-barang');
  };

  const handleSaveStockMovement = (event) => {
    event.preventDefault();
    const qty = Math.max(1, Number(stockQty) || 0);
    if (qty <= 0) return;

    const isStockIn = modalType === 'stock-in';
    const nextStock = isStockIn
      ? itemData.stock + qty
      : Math.max(0, itemData.stock - qty);

    setItemData((prev) => ({
      ...prev,
      stock: nextStock,
      expiryDate:
        isStockIn && stockExpiry.trim() ? stockExpiry.trim() : prev.expiryDate,
    }));

    setDetailState((prev) => {
      const nextBatches = isStockIn
        ? [
            ...prev.batches,
            {
              id: `BATCH-${Date.now()}`,
              label: `Batch #${prev.batches.length + 1}`,
              entryDate: '23 Nov 2026',
              quantity: qty,
              unit: itemData.unit,
              expiryDate: stockExpiry.trim() || itemData.expiryDate,
              isExpiryHighlight: false,
              status: 'Aman',
            },
          ]
        : prev.batches.map((batch, idx) =>
            idx === 0
              ? { ...batch, quantity: Math.max(0, batch.quantity - qty) }
              : batch
          );

      const newHistoryEntry = {
        id: `HIS-${Date.now()}`,
        direction: isStockIn ? 'in' : 'out',
        deltaText: `${isStockIn ? '+' : '-'}${qty} ${itemData.unit}`,
        timestamp: '23 Nov 2026 · 12.20',
        note: isStockIn
          ? stockExpiry.trim()
            ? `Exp. ${stockExpiry.trim()}`
            : 'Barang masuk'
          : 'Terjual',
      };

      return {
        ...prev,
        lastInDate: isStockIn ? '23 Nov 2026' : prev.lastInDate,
        batches: nextBatches,
        history: [newHistoryEntry, ...prev.history],
      };
    });

    closeModal();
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
        dateLabel={dashboardSummary.topbarDateLabel}
        notifications={notifications}
      />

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