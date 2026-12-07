import { Fragment, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Tag,
  Filter,
  Plus,
  Package,
  Pencil,
  Info,
  Check,
  Eye,
  Trash2,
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
  dataBarangChips,
  dataBarangCategories,
  dataBarangStatuses,
  fetchDataBarangData,
} from '../../data/dummyInventory';
import './DataBarangPage.css';

const PAGE_SIZE = 10;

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

const emptyFormState = {
  name: '',
  code: '',
  category: '',
  stock: '',
  unit: '',
  expiryDate: '',
};

function parseExpiryInput(rawExpiry) {
  const trimmed = (rawExpiry || '').trim();
  if (!trimmed) {
    return { formattedDate: 'Tidak tertera', status: 'Tanpa Tanggal' };
  }

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const monthIndex = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    const parsedDate = new Date(year, monthIndex, day);

    if (!Number.isNaN(parsedDate.getTime())) {
      const today = new Date();
      const startToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const diffDays = Math.round((parsedDate - startToday) / (1000 * 60 * 60 * 24));

      let derivedStatus = 'Aman';
      if (diffDays < 0) {
        derivedStatus = 'Kadaluwarsa';
      } else if (diffDays <= 14) {
        derivedStatus = 'Mendekati';
      }

      const monthLabel = monthNamesId[monthIndex] || isoMatch[2];
      return {
        formattedDate: `${day} ${monthLabel} ${year}`,
        status: derivedStatus,
      };
    }
  }

  return {
    formattedDate: trimmed,
    status: 'Aman',
  };
}

export default function DataBarangPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [chips, setChips] = useState(dataBarangChips);
  const reloadProducts = async () => {
    try {
      const result = await fetchDataBarangData();
      setItems(result.items);
      setChips(result.chips);
    } catch (err) {
      console.error('Gagal memuat data barang:', err.message);
    }
  };
  useEffect(() => {
    reloadProducts();
  }, []);
  const [topbarSearch, setTopbarSearch] = useState('');
  const [keyword, setKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [selectedStatus, setSelectedStatus] = useState('Semua Status');
  const [currentPage, setCurrentPage] = useState(1);

  const [modalMode, setModalMode] = useState(null); // 'add' | 'edit' | 'delete' | null
  const [activeItem, setActiveItem] = useState(null);
  const [formState, setFormState] = useState(emptyFormState);

  const combinedQuery = `${topbarSearch} ${keyword}`.trim().toLowerCase();

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCategory =
        selectedCategory === 'Semua' || item.category === selectedCategory;
      const matchesStatus =
        selectedStatus === 'Semua Status' || item.status === selectedStatus;

      if (!matchesCategory || !matchesStatus) return false;
      if (!combinedQuery) return true;

      const terms = combinedQuery.split(/\s+/);
      return terms.every(
        (term) =>
          item.name.toLowerCase().includes(term) ||
          item.code.toLowerCase().includes(term) ||
          item.category.toLowerCase().includes(term)
      );
    });
  }, [items, selectedCategory, selectedStatus, combinedQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedItems = useMemo(() => {
    const startIndex = (safePage - 1) * PAGE_SIZE;
    return filteredItems.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredItems, safePage]);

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


  const handleChipSelect = (chipId) => {
    setSelectedCategory(chipId);
    setCurrentPage(1);
  };

  const handleCategoryDropdown = (event) => {
    const value = event.target.value;
    setSelectedCategory(value === 'Semua Kategori' ? 'Semua' : value);
    setCurrentPage(1);
  };

  const handleStatusDropdown = (event) => {
    setSelectedStatus(event.target.value);
    setCurrentPage(1);
  };

  const openAddModal = () => {
    setActiveItem(null);
    setFormState(emptyFormState);
    setModalMode('add');
  };

  const openEditModal = (item) => {
    setActiveItem(item);
    setFormState({
      name: item.name,
      code: item.code,
      category: item.category,
      stock: String(item.stock),
      unit: item.unit,
      expiryDate: '',
    });
    setModalMode('edit');
  };

  const openDeleteModal = (item) => {
    setActiveItem(item);
    setModalMode('delete');
  };

  const closeModal = () => {
    setModalMode(null);
    setActiveItem(null);
  };

  const handleSaveForm = async (event) => {
    event.preventDefault();
    const trimmedName = formState.name.trim();
    if (!trimmedName) return;

    const generatedCode = `BRG-${String(items.length + 1).padStart(3, '0')}`;
    const resolvedCode = formState.code.trim() || generatedCode;
    const resolvedCategory = formState.category || 'Beras & Tepung';
    const normalizedStock = Math.max(0, Number(formState.stock) || 0);
    const resolvedUnit = formState.unit || 'bungkus';

    try {
      if (modalMode === 'add') {
        const created = await api.createProduct({
          name: trimmedName,
          code: resolvedCode,
          category: resolvedCategory,
          unit: resolvedUnit,
        });

        // Jika mengisi stok awal saat tambah barang, catat sebagai batch masuk pertama
        const newProductId = created?.data?.id || created?.id;
        if (normalizedStock > 0 && newProductId) {
          await api.stockIn({
            productId: newProductId,
            quantity: normalizedStock,
            expiryDate: formState.expiryDate || null,
            note: 'Stok awal barang baru',
          });
        }
        setCurrentPage(1);
      } else if (modalMode === 'edit' && activeItem) {
        const targetId = activeItem.dbId || activeItem.id;
        await api.updateProduct(targetId, {
          name: trimmedName,
          code: resolvedCode,
          category: resolvedCategory,
          unit: resolvedUnit,
        });
      }

      await reloadProducts();
      closeModal();
    } catch (err) {
      alert(`Gagal menyimpan barang: ${err.message}`);
    }
  };

  const handleConfirmDelete = async () => {
    if (!activeItem) return;
    try {
      const targetId = activeItem.dbId || activeItem.id;
      await api.deleteProduct(targetId);
      await reloadProducts();
      closeModal();
    } catch (err) {
      alert(`Gagal menghapus barang: ${err.message}`);
    }
  };

  const startRange =
    filteredItems.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endRange = Math.min(safePage * PAGE_SIZE, filteredItems.length);

  const pageNumbers = useMemo(() => {
    if (totalPages <= 4) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    if (safePage <= 3) {
      return [1, 2, 3];
    }

    if (safePage >= totalPages - 2) {
      return [totalPages - 2, totalPages - 1, totalPages];
    }

    return [safePage - 1, safePage, safePage + 1];
  }, [safePage, totalPages]);

  return (
    <section className="st-page st-db-page">
      <Topbar
        title="Data Barang"
        subtitle="Kelola daftar barang, kategori, dan jumlah stok"
        searchValue={topbarSearch}
        onSearchChange={(event) => {
          setTopbarSearch(event.target.value);
          setCurrentPage(1);
        }}
        dateLabel={dashboardSummary.topbarDateLabel}
        notifications={notifications}
      />

      <div className="st-db-toolbar">
        <div className="st-db-search-box">
          <Search size={15} className="st-db-search-icon" />
          <input
            type="text"
            value={keyword}
            onChange={(event) => {
              setKeyword(event.target.value);
              setCurrentPage(1);
            }}
            placeholder="Cari nama atau kode barang..."
            aria-label="Cari nama atau kode barang"
            className="st-db-search-input"
          />
        </div>

        <div className="st-db-select-wrap">
          <Tag size={14} className="st-db-select-icon" />
          <select
            value={selectedCategory === 'Semua' ? 'Semua Kategori' : selectedCategory}
            onChange={handleCategoryDropdown}
            aria-label="Filter kategori"
            className="st-db-select"
          >
            <option value="Semua Kategori">Semua Kategori</option>
            {dataBarangCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="st-db-select-wrap">
          <Filter size={14} className="st-db-select-icon" />
          <select
            value={selectedStatus}
            onChange={handleStatusDropdown}
            aria-label="Filter status"
            className="st-db-select"
          >
            <option value="Semua Status">Semua Status</option>
            {dataBarangStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <Button
          type="button"
          className="st-db-add-btn"
          onClick={openAddModal}
        >
          <Plus size={15} />
          <span>Tambah Barang</span>
        </Button>
      </div>

      <div className="st-db-chips-row" role="tablist" aria-label="Filter kategori cepat">
        {chips.map((chip) => {
          const isSelected = selectedCategory === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`st-db-chip ${isSelected ? 'is-active' : ''}`}
              onClick={() => handleChipSelect(chip.id)}
            >
              <span>{chip.label}</span>
              <span className="st-db-chip-count">{chip.count}</span>
            </button>
          );
        })}
      </div>

      <div className="st-db-card">
        <div className="st-db-card-header">
          <h2 className="st-db-card-title">Daftar Barang</h2>
          <p className="st-db-card-subtitle">
            Menampilkan {paginatedItems.length} dari {filteredItems.length} barang
          </p>
        </div>

        <div className="st-db-table-scroll">
          <table className="st-db-table">
            <thead>
              <tr>
                <th>Barang</th>
                <th>Kategori</th>
                <th>Stok</th>
                <th>Kadaluwarsa Terdekat</th>
                <th>Status</th>
                <th className="st-db-th-actions">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {paginatedItems.length > 0 ? (
                paginatedItems.map((item) => {
                  const isUnsetExpiry = item.expiryDate === 'Tidak tertera';
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="st-db-product-cell">
                          <span className="st-db-product-icon" aria-hidden="true">
                            <Package size={15} />
                          </span>
                          <div className="st-db-product-info">
                            <strong className="st-db-product-name">{item.name}</strong>
                            <span className="st-db-product-code">{item.code}</span>
                          </div>
                        </div>
                      </td>
                      <td className="st-db-category-cell">{item.category}</td>
                      <td className="st-db-stock-cell">
                        <strong>{item.stock}</strong> <span>{item.unit}</span>
                      </td>
                      <td
                        className={`st-db-expiry-cell ${
                          isUnsetExpiry ? 'is-muted' : ''
                        }`}
                      >
                        {item.expiryDate}
                      </td>
                      <td>
                        <StatusBadge label={item.status} />
                      </td>
                      <td>
                        <div className="st-db-actions-cell">
                          <button
                            type="button"
                            className="st-db-action-btn"
                            aria-label={`Lihat detail ${item.name}`}
                            onClick={() => navigate(`/data-barang/${item.id}`)}
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            className="st-db-action-btn"
                            aria-label={`Edit ${item.name}`}
                            onClick={() => openEditModal(item)}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="st-db-action-btn st-db-action-btn--delete"
                            aria-label={`Hapus ${item.name}`}
                            onClick={() => openDeleteModal(item)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="st-db-empty-state">
                    Tidak ada data barang yang sesuai dengan filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="st-db-card-footer">
          <span className="st-db-footer-info">
            Menampilkan {startRange}–{endRange} dari {filteredItems.length} barang
          </span>

          <div className="st-db-pagination" aria-label="Navigasi halaman tabel">
            <button
              type="button"
              className="st-db-page-btn"
              aria-label="Halaman sebelumnya"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            >
              <ChevronLeft size={14} />
            </button>

            {pageNumbers.map((num, index) => (
              <Fragment key={num}>
                {index === 0 && num > 2 && (
                  <>
                    <button
                      type="button"
                      className="st-db-page-btn"
                      onClick={() => setCurrentPage(1)}
                    >
                      1
                    </button>
                    <span className="st-db-page-ellipsis" aria-hidden="true">
                      ...
                    </span>
                  </>
                )}

                {index > 0 && num - pageNumbers[index - 1] > 1 && (
                  <span className="st-db-page-ellipsis" aria-hidden="true">
                    ...
                  </span>
                )}

                <button
                  type="button"
                  className={`st-db-page-btn ${
                    safePage === num ? 'is-active' : ''
                  }`}
                  onClick={() => setCurrentPage(num)}
                >
                  {num}
                </button>
              </Fragment>
            ))}

            {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
              <span className="st-db-page-ellipsis" aria-hidden="true">
                ...
              </span>
            )}

            {pageNumbers[pageNumbers.length - 1] < totalPages && (
              <button
                type="button"
                className={`st-db-page-btn ${
                  safePage === totalPages ? 'is-active' : ''
                }`}
                onClick={() => setCurrentPage(totalPages)}
              >
                {totalPages}
              </button>
            )}
            
            <button
              type="button"
              className="st-db-page-btn"
              aria-label="Halaman berikutnya"
              disabled={safePage >= totalPages}
              onClick={() =>
                setCurrentPage((prev) => Math.min(totalPages, prev + 1))
              }
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      <OverlayModal
        isOpen={modalMode === 'add'}
        onClose={closeModal}
        title="Tambah Data Barang"
        subtitle="Lengkapi informasi barang baru di toko"
        icon={<Package size={18} />}
        iconTone="green"
        maxWidth={540}
      >
        <form className="st-db-modal-form" onSubmit={handleSaveForm}>
          <div className="st-db-modal-field">
            <label htmlFor="db-add-name">Nama Barang</label>
            <input
              id="db-add-name"
              type="text"
              value={formState.name}
              onChange={(e) => setFormState((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Contoh: Minyak Goreng 1 L"
              className="st-db-input-highlight"
              required
            />
          </div>

          <div className="st-db-modal-row">
            <div className="st-db-modal-field">
              <label htmlFor="db-add-category">Kategori</label>
              <select
                id="db-add-category"
                value={formState.category}
                onChange={(e) => setFormState((prev) => ({ ...prev, category: e.target.value }))}
              >
                <option value="">Pilih kategori</option>
                {dataBarangCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="st-db-modal-field">
              <label htmlFor="db-add-code">Kode Barang</label>
              <input
                id="db-add-code"
                type="text"
                value={formState.code}
                onChange={(e) => setFormState((prev) => ({ ...prev, code: e.target.value }))}
                placeholder="Contoh: BRG-129"
              />
            </div>
          </div>

          <div className="st-db-modal-row">
            <div className="st-db-modal-field">
              <label htmlFor="db-add-unit">Satuan</label>
              <select
                id="db-add-unit"
                value={formState.unit}
                onChange={(e) => setFormState((prev) => ({ ...prev, unit: e.target.value }))}
              >
                <option value="">Pilih satuan</option>
                {satuanOptions.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>

            <div className="st-db-modal-field">
              <label htmlFor="db-add-stock">Stok Awal</label>
              <input
                id="db-add-stock"
                type="number"
                min="0"
                value={formState.stock}
                onChange={(e) => setFormState((prev) => ({ ...prev, stock: e.target.value }))}
                placeholder="0"
              />
            </div>
          </div>

          <div className="st-db-modal-field">
            <label htmlFor="db-add-expiry">Tanggal Kadaluwarsa</label>
            <input
              id="db-add-expiry"
              type="date"
              value={formState.expiryDate}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, expiryDate: e.target.value }))
              }
            />
          </div>

          <div className="st-db-modal-info-banner">
            <span className="st-db-modal-info-icon" aria-hidden="true">
              <Info size={14} />
            </span>
            <div className="st-db-modal-info-text">
              <strong>Tanggal kadaluwarsa dicatat saat barang masuk</strong>
              <span>Supaya setiap batch punya tanggal kadaluwarsanya sendiri.</span>
            </div>
          </div>

          <div className="st-db-modal-actions">
            <Button
              type="button"
              className="st-db-modal-cancel"
              onClick={closeModal}
            >
              Batal
            </Button>
            <Button type="submit" className="st-db-modal-submit">
              <Check size={14} />
              <span>Simpan Barang</span>
            </Button>
          </div>
        </form>
      </OverlayModal>

      <OverlayModal
        isOpen={modalMode === 'edit'}
        onClose={closeModal}
        title="Edit Data Barang"
        subtitle={`Perbarui informasi ${activeItem?.name || 'barang'}`}
        icon={<Pencil size={17} />}
        iconTone="blue"
        maxWidth={540}
      >
        <form className="st-db-modal-form" onSubmit={handleSaveForm}>
          <div className="st-db-modal-field">
            <label htmlFor="db-edit-name">Nama Barang</label>
            <input
              id="db-edit-name"
              type="text"
              value={formState.name}
              onChange={(e) => setFormState((prev) => ({ ...prev, name: e.target.value }))}
              required
            />
          </div>

          <div className="st-db-modal-row">
            <div className="st-db-modal-field">
              <label htmlFor="db-edit-category">Kategori</label>
              <select
                id="db-edit-category"
                value={formState.category}
                onChange={(e) => setFormState((prev) => ({ ...prev, category: e.target.value }))}
              >
                {dataBarangCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="st-db-modal-field">
              <label htmlFor="db-edit-code">Kode Barang</label>
              <input
                id="db-edit-code"
                type="text"
                value={formState.code}
                onChange={(e) => setFormState((prev) => ({ ...prev, code: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="st-db-modal-row">
            <div className="st-db-modal-field">
              <label htmlFor="db-edit-unit">Satuan</label>
              <select
                id="db-edit-unit"
                value={formState.unit}
                onChange={(e) => setFormState((prev) => ({ ...prev, unit: e.target.value }))}
              >
                {satuanOptions.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>

            <div className="st-db-modal-field">
              <label htmlFor="db-edit-stock">Stok Saat Ini</label>
              <input
                id="db-edit-stock"
                type="number"
                min="0"
                value={formState.stock}
                onChange={(e) => setFormState((prev) => ({ ...prev, stock: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="st-db-modal-actions">
            <Button
              type="button"
              className="st-db-modal-cancel"
              onClick={closeModal}
            >
              Batal
            </Button>
            <Button type="submit" className="st-db-modal-submit">
              <Check size={14} />
              <span>Simpan Perubahan</span>
            </Button>
          </div>
        </form>
      </OverlayModal>

      <OverlayModal
        isOpen={modalMode === 'delete'}
        onClose={closeModal}
        hideHeader
        maxWidth={440}
      >
        <div className="st-db-delete-dialog">
          <div className="st-db-delete-icon-wrap" aria-hidden="true">
            <Trash2 size={22} />
          </div>
          <h3 className="st-db-delete-title">Hapus {activeItem?.name}?</h3>
          <p className="st-db-delete-desc">
            Data barang dan 2 batch stoknya akan dihapus.
            <br />
            Riwayat transaksi tetap tersimpan.
          </p>
          <div className="st-db-delete-actions">
            <Button
              type="button"
              className="st-db-delete-cancel"
              onClick={closeModal}
            >
              Batal
            </Button>
            <Button
              type="button"
              className="st-db-delete-confirm"
              onClick={handleConfirmDelete}
            >
              <Trash2 size={14} />
              <span>Ya, Hapus</span>
            </Button>
          </div>
        </div>
      </OverlayModal>
    </section>
  );
}