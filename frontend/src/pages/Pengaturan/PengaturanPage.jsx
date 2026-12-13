import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Store,
  CalendarClock,
  Shield,
  Info,
  User,
  Calendar,
  Lock,
  LogOut,
  Check,
  Sparkles,
} from 'lucide-react';
import Topbar from '../../components/Topbar/Topbar';
import Button from '../../components/Button/Button';
import OverlayModal from '../../components/OverlayModal/OverlayModal';
import { settingsApi } from '../../api/inventoryApi';
import { useAuth } from '../../context/authContextStore';
import './PengaturanPage.css';

const navSections = [
  { id: 'profil-toko', label: 'Profil Toko', icon: Store },
  {
    id: 'pemantauan-kadaluwarsa',
    label: 'Pemantauan Kadaluwarsa',
    icon: CalendarClock,
  },
  { id: 'akun-keamanan', label: 'Akun & Keamanan', icon: Shield },
  { id: 'tentang-aplikasi', label: 'Tentang Aplikasi', icon: Info },
];

const aboutHighlights = [
  'Pencatatan stok masuk & keluar berbasis batch dengan urutan kadaluwarsa terdekat (FEFO).',
  'Peringatan dini barang mendekati kadaluwarsa serta penanda khusus barang tanpa tanggal.',
  'Riwayat transaksi tersimpan rapi untuk memudahkan pengecekan stok rak harian.',
];

const initialSettingsFallback = {
  storeName: 'Toko Bapak Affan',
  ownerName: 'Bapak Affan',
  address: '',
  nearExpiryDays: 30,
  showDashboardWarning: true,
  markNoExpiryItems: true,
  pickNearestBatchFirst: true,
  notifyInApp: true,
  username: 'affan.sembako',
};

export default function PengaturanPage() {
  const navigate = useNavigate();
  const { logout, refreshSession } = useAuth();
  const logoInputRef = useRef(null);

  const [savedSettings, setSavedSettings] = useState(initialSettingsFallback);
  const [form, setForm] = useState(initialSettingsFallback);
  const [logoPreview, setLogoPreview] = useState('');
  const [activeNav, setActiveNav] = useState('profil-toko');
  const [topbarSearch, setTopbarSearch] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    let active = true;
    settingsApi
      .get()
      .then((data) => {
        if (!active || !data) return;
        setSavedSettings(data);
        setForm(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleNavSelect = (sectionId) => {
    setActiveNav(sectionId);
    if (sectionId === 'tentang-aplikasi') {
      setIsAboutModalOpen(true);
      return;
    }
    const targetEl = document.getElementById(`sec-${sectionId}`);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      setStatusMessage('Ukuran logo maksimal 1 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLogoPreview(reader.result);
        setStatusMessage('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCancelChanges = () => {
    setForm({ ...savedSettings });
    setStatusMessage('Perubahan dibatalkan.');
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    const cleanedDays = Math.max(1, Number(form.nearExpiryDays) || 30);
    const payload = { ...form, nearExpiryDays: cleanedDays };

    try {
      const updated = await settingsApi.update(payload);
      setForm(updated);
      setSavedSettings(updated);
      await refreshSession();
      setStatusMessage('Pengaturan toko berhasil disimpan.');
    } catch (error) {
      setStatusMessage(error.message || 'Gagal menyimpan pengaturan.');
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      setPasswordError('Lengkapi kata sandi lama dan baru terlebih dahulu.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }

    try {
      await settingsApi.updatePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordError('');
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      setIsPasswordModalOpen(false);
      setStatusMessage('Kata sandi akun berhasil diperbarui.');
    } catch (error) {
      setPasswordError(error.message || 'Gagal memperbarui kata sandi.');
    }
  };

  const handleConfirmLogout = async () => {
    await logout();
    setIsLogoutModalOpen(false);
    navigate('/login', { replace: true });
  };

  return (
    <section className="st-page st-pg-page">
      <Topbar
        title="Pengaturan"
        subtitle="Atur profil toko, pemantauan kadaluwarsa, dan akun"
        searchValue={topbarSearch}
        onSearchChange={(e) => {
          const val = e.target.value;
          setTopbarSearch(val);
          if (val.trim()) {
            navigate('/data-barang');
          }
        }}
      />

      <div className="st-pg-layout">
        <aside className="st-pg-sidenav" aria-label="Menu pengaturan">
          {navSections.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`st-pg-sidenav-btn ${isActive ? 'is-active' : ''}`}
                onClick={() => handleNavSelect(item.id)}
              >
                <IconComponent size={15} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        <form className="st-pg-main" onSubmit={handleSaveSettings}>
          {activeNav === 'profil-toko' && (
          <div id="sec-profil-toko" className="st-pg-card">
            <h2 className="st-pg-card-title">Profil toko</h2>

            <div className="st-pg-logo-row">
              <div className="st-pg-logo-left">
                <div className="st-pg-logo-box">
                  {logoPreview ? (
                    <img
                      src={logoPreview}
                      alt="Logo toko"
                      className="st-pg-logo-img"
                    />
                  ) : (
                    <Store size={20} />
                  )}
                </div>
                <div className="st-pg-logo-meta">
                  <strong className="st-pg-logo-title">Logo toko</strong>
                  <span className="st-pg-logo-hint">
                    PNG atau JPG, maks. 1 MB
                  </span>
                </div>
              </div>

              <input
                ref={logoInputRef}
                type="file"
                accept="image/png,image/jpeg"
                onChange={handleLogoChange}
                className="st-pg-hidden-input"
              />
              <button
                type="button"
                className="st-pg-outline-btn"
                onClick={() => logoInputRef.current?.click()}
              >
                Ganti Logo
              </button>
            </div>

            <div className="st-pg-two-col">
              <div className="st-pg-field">
                <label htmlFor="pg-store-name" className="st-pg-label">
                  Nama Toko
                </label>
                <div className="st-pg-input-wrap">
                  <Store size={14} className="st-pg-input-icon" />
                  <input
                    id="pg-store-name"
                    type="text"
                    value={form.storeName}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        storeName: e.target.value,
                      }))
                    }
                    className="st-pg-input has-icon"
                  />
                </div>
              </div>

              <div className="st-pg-field">
                <label htmlFor="pg-owner-name" className="st-pg-label">
                  Nama Pemilik
                </label>
                <div className="st-pg-input-wrap">
                  <User size={14} className="st-pg-input-icon" />
                  <input
                    id="pg-owner-name"
                    type="text"
                    value={form.ownerName}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        ownerName: e.target.value,
                      }))
                    }
                    className="st-pg-input has-icon"
                  />
                </div>
              </div>
            </div>

            <div className="st-pg-field">
              <label htmlFor="pg-store-address" className="st-pg-label">
                Alamat
              </label>
              <input
                id="pg-store-address"
                type="text"
                value={form.address}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, address: e.target.value }))
                }
                className="st-pg-input"
              />
            </div>
          </div>
          )}

          {activeNav === 'pemantauan-kadaluwarsa' && (
          <div id="sec-pemantauan-kadaluwarsa" className="st-pg-card">
            <h2 className="st-pg-card-title">Pemantauan kadaluwarsa</h2>

            <div className="st-pg-field st-pg-days-field">
              <label htmlFor="pg-near-days" className="st-pg-label">
                Batas “mendekati kadaluwarsa”
              </label>
              <div className="st-pg-input-wrap st-pg-days-wrap">
                <Calendar size={14} className="st-pg-input-icon" />
                <input
                  id="pg-near-days"
                  type="number"
                  min={1}
                  max={365}
                  value={form.nearExpiryDays}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      nearExpiryDays: e.target.value,
                    }))
                  }
                  className="st-pg-input has-icon"
                />
              </div>
              <span className="st-pg-field-hint">
                hari sebelum tanggal kadaluwarsa
              </span>
            </div>

            <div className="st-pg-toggle-list">
              <div className="st-pg-toggle-row">
                <div className="st-pg-toggle-info">
                  <strong className="st-pg-toggle-title">
                    Tampilkan peringatan di Dashboard
                  </strong>
                  <span className="st-pg-toggle-desc">
                    Kartu peringatan muncul saat ada barang mendekati/lewat
                    tanggal.
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={form.showDashboardWarning}
                  aria-label="Tampilkan peringatan di Dashboard"
                  className={`st-pg-switch ${
                    form.showDashboardWarning ? 'is-on' : ''
                  }`}
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      showDashboardWarning: !prev.showDashboardWarning,
                    }))
                  }
                >
                  <span className="st-pg-switch-thumb" />
                </button>
              </div>

              <div className="st-pg-toggle-row">
                <div className="st-pg-toggle-info">
                  <strong className="st-pg-toggle-title">
                    Tandai barang tanpa tanggal kadaluwarsa
                  </strong>
                  <span className="st-pg-toggle-desc">
                    Barang yang tanggalnya tidak tertera diberi status khusus.
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={form.markNoExpiryItems}
                  aria-label="Tandai barang tanpa tanggal kadaluwarsa"
                  className={`st-pg-switch ${
                    form.markNoExpiryItems ? 'is-on' : ''
                  }`}
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      markNoExpiryItems: !prev.markNoExpiryItems,
                    }))
                  }
                >
                  <span className="st-pg-switch-thumb" />
                </button>
              </div>

              <div className="st-pg-toggle-row">
                <div className="st-pg-toggle-info">
                  <strong className="st-pg-toggle-title">
                    Keluarkan dari batch terdekat dulu
                  </strong>
                  <span className="st-pg-toggle-desc">
                    Stok keluar otomatis diambil dari batch yang paling cepat
                    kadaluwarsa.
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={form.pickNearestBatchFirst}
                  aria-label="Keluarkan dari batch terdekat dulu"
                  className={`st-pg-switch ${
                    form.pickNearestBatchFirst ? 'is-on' : ''
                  }`}
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      pickNearestBatchFirst: !prev.pickNearestBatchFirst,
                    }))
                  }
                >
                  <span className="st-pg-switch-thumb" />
                </button>
              </div>

              <div className="st-pg-toggle-row">
                <div className="st-pg-toggle-info">
                  <strong className="st-pg-toggle-title">
                    Ingatkan lewat notifikasi aplikasi
                  </strong>
                  <span className="st-pg-toggle-desc">
                    Lonceng notifikasi menampilkan barang yang perlu diperiksa.
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={form.notifyInApp}
                  aria-label="Ingatkan lewat notifikasi aplikasi"
                  className={`st-pg-switch ${form.notifyInApp ? 'is-on' : ''}`}
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      notifyInApp: !prev.notifyInApp,
                    }))
                  }
                >
                  <span className="st-pg-switch-thumb" />
                </button>
              </div>
            </div>
          </div>
          )}

          {activeNav === 'akun-keamanan' && (
          <div id="sec-akun-keamanan" className="st-pg-card">
            <h2 className="st-pg-card-title">Akun &amp; keamanan</h2>

            <div className="st-pg-field">
              <label htmlFor="pg-username" className="st-pg-label">
                Nama Pengguna
              </label>
              <div className="st-pg-account-row">
                <div className="st-pg-input-wrap st-pg-username-wrap">
                  <User size={14} className="st-pg-input-icon" />
                  <input
                    id="pg-username"
                    type="text"
                    value={form.username}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        username: e.target.value,
                      }))
                    }
                    className="st-pg-input has-icon"
                  />
                </div>

                <button
                  type="button"
                  className="st-pg-outline-btn"
                  onClick={() => {
                    setPasswordError('');
                    setIsPasswordModalOpen(true);
                  }}
                >
                  <Lock size={13} />
                  <span>Ganti Kata Sandi</span>
                </button>

                <button
                  type="button"
                  className="st-pg-logout-btn"
                  onClick={() => setIsLogoutModalOpen(true)}
                >
                  <LogOut size={13} />
                  <span>Keluar dari Akun</span>
                </button>
              </div>
            </div>
          </div>
          )}

          <div className="st-pg-footer-actions">
            {statusMessage && (
              <span className="st-pg-status-note">{statusMessage}</span>
            )}
            <Button
              type="button"
              className="st-pg-cancel-btn"
              onClick={handleCancelChanges}
            >
              Batalkan
            </Button>
            <Button type="submit" className="st-pg-save-btn">
              <Check size={14} />
              <span>Simpan Pengaturan</span>
            </Button>
          </div>
        </form>
      </div>

      <OverlayModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        hideHeader
        maxWidth={420}
      >
        <div className="st-pg-logout-dialog">
          <div className="st-pg-logout-icon-wrap" aria-hidden="true">
            <LogOut size={20} />
          </div>
          <h3 className="st-pg-logout-title">Keluar dari akun?</h3>
          <p className="st-pg-logout-desc">
            Anda akan keluar dari sesi {form.storeName} dan diarahkan ke
            halaman masuk.
          </p>
          <div className="st-pg-logout-actions">
            <Button
              type="button"
              className="st-pg-cancel-btn"
              onClick={() => setIsLogoutModalOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="button"
              className="st-pg-logout-confirm-btn"
              onClick={handleConfirmLogout}
            >
              Ya, Keluar
            </Button>
          </div>
        </div>
      </OverlayModal>

      <OverlayModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        title="Ganti Kata Sandi"
        subtitle="Perbarui kata sandi masuk akun pemilik toko"
        maxWidth={430}
      >
        <form className="st-pg-modal-form" onSubmit={handlePasswordSubmit}>
          <div className="st-pg-field">
            <label htmlFor="pg-old-pass" className="st-pg-label">
              Kata Sandi Saat Ini
            </label>
            <input
              id="pg-old-pass"
              type="password"
              value={passwordForm.currentPassword}
              onChange={(e) =>
                setPasswordForm((prev) => ({
                  ...prev,
                  currentPassword: e.target.value,
                }))
              }
              className="st-pg-input"
            />
          </div>

          <div className="st-pg-field">
            <label htmlFor="pg-new-pass" className="st-pg-label">
              Kata Sandi Baru
            </label>
            <input
              id="pg-new-pass"
              type="password"
              value={passwordForm.newPassword}
              onChange={(e) =>
                setPasswordForm((prev) => ({
                  ...prev,
                  newPassword: e.target.value,
                }))
              }
              className="st-pg-input"
            />
          </div>

          <div className="st-pg-field">
            <label htmlFor="pg-confirm-pass" className="st-pg-label">
              Konfirmasi Kata Sandi Baru
            </label>
            <input
              id="pg-confirm-pass"
              type="password"
              value={passwordForm.confirmPassword}
              onChange={(e) =>
                setPasswordForm((prev) => ({
                  ...prev,
                  confirmPassword: e.target.value,
                }))
              }
              className="st-pg-input"
            />
          </div>

          {passwordError && (
            <p className="st-pg-modal-error">{passwordError}</p>
          )}

          <div className="st-pg-modal-actions">
            <Button
              type="button"
              className="st-pg-cancel-btn"
              onClick={() => setIsPasswordModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" className="st-pg-save-btn">
              Simpan Kata Sandi
            </Button>
          </div>
        </form>
      </OverlayModal>

      <OverlayModal
        isOpen={isAboutModalOpen}
        onClose={() => {
          setIsAboutModalOpen(false);
          setActiveNav('profil-toko');
        }}
        title="Tentang SembakoTrack"
        subtitle="Sistem Pencatatan Inventori & Pemantauan Kadaluwarsa Toko Sembako"
        maxWidth={500}
      >
        <div className="st-pg-about-body">
          <div className="st-pg-about-banner">
            <span className="st-pg-about-badge" aria-hidden="true">
              <Store size={18} />
            </span>
            <div className="st-pg-about-banner-copy">
              <strong className="st-pg-about-appname">SembakoTrack</strong>
              <span className="st-pg-about-tagline">
                Asisten stok harian untuk toko sembako &amp; kelontong
              </span>
            </div>
            <span className="st-pg-about-pill">v1.0.0</span>
          </div>

          <p className="st-pg-about-text">
            SembakoTrack membantu pemilik toko kelontong memantau stok masuk,
            stok keluar berdasarkan tanggal kadaluwarsa terdekat (FEFO), serta
            pengingat barang mendekati kadaluwarsa.
          </p>

          <ul className="st-pg-about-list">
            {aboutHighlights.map((point) => (
              <li key={point} className="st-pg-about-list-item">
                <Sparkles size={13} className="st-pg-about-list-icon" />
                <span>{point}</span>
              </li>
            ))}
          </ul>

          <div className="st-pg-about-divider" />
          <div className="st-pg-about-meta">
            <span>Versi Aplikasi</span>
            <strong>1.0.0</strong>
          </div>
        </div>
      </OverlayModal>
    </section>
  );
}