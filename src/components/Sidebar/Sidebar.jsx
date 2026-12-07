import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Store,
  LayoutGrid,
  Box,
  Download,
  Upload,
  CalendarClock,
  History,
  BarChart2,
  Settings,
  AlertTriangle,
  ChevronRight,
  LogOut,
} from 'lucide-react';
import OverlayModal from '../OverlayModal/OverlayModal';
import Button from '../Button/Button';
import {
  storeProfile,
  fetchKadaluwarsaData,
  fetchSettingsData,
  getSavedStoreLogo,
} from '../../data/dummyInventory';
import './Sidebar.css';

const mainMenu = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutGrid },
  { label: 'Data Barang', to: '/data-barang', icon: Box },
  { label: 'Barang Masuk', to: '/barang-masuk', icon: Download },
  { label: 'Barang Keluar', to: '/barang-keluar', icon: Upload },
];

const monitoringMenu = [
  {
    label: 'Kadaluwarsa',
    to: '/kadaluwarsa',
    icon: CalendarClock,
    badgeType: 'count',
  },
  { label: 'Riwayat Stok', to: '/riwayat-stok', icon: History },
];

const otherMenu = [
  { label: 'Laporan', to: '/laporan', icon: BarChart2, badge: 'Baru', badgeType: 'new' },
  { label: 'Pengaturan', to: '/pengaturan', icon: Settings },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [nearExpiryCount, setNearExpiryCount] = useState(0);
  const [expiredCount, setExpiredCount] = useState(0);
  const [profile, setProfile] = useState(storeProfile);
  const [storeLogo, setStoreLogo] = useState(() => getSavedStoreLogo());

  useEffect(() => {
    const syncLogo = () => setStoreLogo(getSavedStoreLogo());
    window.addEventListener('store-logo-updated', syncLogo);
    window.addEventListener('storage', syncLogo);
    return () => {
      window.removeEventListener('store-logo-updated', syncLogo);
      window.removeEventListener('storage', syncLogo);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadProfile = () => {
      fetchSettingsData()
        .then((res) => {
          if (isMounted && res?.profile) {
            setProfile(res.profile);
          }
        })
        .catch(() => {});
    };

    loadProfile();
    window.addEventListener('store-profile-updated', loadProfile);

    fetchKadaluwarsaData()
      .then((res) => {
        if (!isMounted) return;
        const rows = res.rows || [];
        setNearExpiryCount(
          rows.filter((item) => item.status === 'Mendekati').length
        );
        setExpiredCount(
          rows.filter((item) => item.status === 'Kadaluwarsa').length
        );
      })
      .catch(() => {
        if (isMounted) {
          setNearExpiryCount(0);
          setExpiredCount(0);
        }
      });

    fetchSettingsData()
      .then((res) => {
        if (isMounted && res?.profile) {
          setProfile(res.profile);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
      window.removeEventListener('store-profile-updated', loadProfile);
    };
  }, []);

  const handleConfirmLogout = () => {
    setIsLogoutOpen(false);
    navigate('/login');
  };

  const renderItems = (items) => (
    <ul className="st-sidebar-list">
      {items.map((item) => {
        const IconComponent = item.icon;

        const badge =
          item.badgeType === 'count' ? expiredCount : item.badge;

        return (
          <li key={item.to} className="st-sidebar-item">
            <NavLink
              to={item.to}
              className={({ isActive }) =>
                `st-sidebar-link ${isActive ? 'is-active' : ''}`.trim()
              }
            >
              <IconComponent size={16} className="st-sidebar-icon" />
              <span className="st-sidebar-label">{item.label}</span>

              {badge !== undefined && badge !== null && badge !== 0 && (
                <span
                  className={`st-sidebar-badge ${
                    item.badgeType === 'new' ? 'is-new' : 'is-count'
                  }`}
                >
                  {badge}
                </span>
              )}
            </NavLink>
          </li>
        );
      })}
    </ul>
  );

  return (
    <aside className="st-sidebar">
      <div className="st-sidebar-brand">
        <span
          className="st-sidebar-brand-icon"
          aria-hidden="true"
          style={{ overflow: 'hidden' }}
        >
          {storeLogo ? (
            <img
              src={storeLogo}
              alt={profile.storeName}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
              }}
            />
          ) : (
            <Store size={18} />
          )}
        </span>
        <div className="st-sidebar-brand-text">
          <div className="st-sidebar-app-name">{profile.appName}</div>
          <div className="st-sidebar-store-name">{profile.storeName}</div>
        </div>
      </div>

      <nav className="st-sidebar-nav" aria-label="Navigasi Utama">
        <div className="st-sidebar-section">
          <div className="st-sidebar-section-title">MENU UTAMA</div>
          {renderItems(mainMenu)}
        </div>

        <div className="st-sidebar-section">
          <div className="st-sidebar-section-title">PEMANTAUAN</div>
          {renderItems(monitoringMenu)}
        </div>

        <div className="st-sidebar-section">
          <div className="st-sidebar-section-title">LAINNYA</div>
          {renderItems(otherMenu)}
        </div>
      </nav>

      <div className="st-sidebar-alert">
        <div className="st-sidebar-alert-header">
          <AlertTriangle size={16} className="st-sidebar-alert-icon" />
          <span className="st-sidebar-alert-title">Perlu diperiksa</span>
        </div>
        <p className="st-sidebar-alert-desc">
          {nearExpiryCount === 0 && expiredCount === 0
            ? 'Semua stok aman, tidak ada barang mendekati kadaluwarsa.'
            : `${nearExpiryCount} barang mendekati dan ${expiredCount} barang sudah kadaluwarsa.`}
        </p>
        <NavLink to="/kadaluwarsa" className="st-sidebar-alert-link">
          <span>Periksa sekarang</span>
          <ChevronRight size={14} />
        </NavLink>
      </div>

      <div className="st-sidebar-profile">
        <span className="st-sidebar-avatar">{profile.initials}</span>
        <div className="st-sidebar-user-info">
          <div className="st-sidebar-user-name">{profile.ownerName}</div>
          <div className="st-sidebar-user-role">{profile.roleLabel}</div>
        </div>
        <button
          type="button"
          className="st-sidebar-logout"
          aria-label="Keluar"
          onClick={() => setIsLogoutOpen(true)}
        >
          <LogOut size={16} />
        </button>
      </div>

      <OverlayModal
        isOpen={isLogoutOpen}
        onClose={() => setIsLogoutOpen(false)}
        hideHeader
        maxWidth={430}
      >
        <div className="st-logout-dialog">
          <div className="st-logout-icon-wrap" aria-hidden="true">
            <LogOut size={22} />
          </div>
          <h3 className="st-logout-title">Keluar dari SembakoTrack?</h3>
          <p className="st-logout-desc">
            Kamu perlu masuk lagi untuk mengelola stok toko.
          </p>
          <div className="st-logout-actions">
            <Button
              type="button"
              className="st-logout-cancel"
              onClick={() => setIsLogoutOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="button"
              className="st-logout-confirm"
              onClick={handleConfirmLogout}
            >
              <LogOut size={15} />
              <span>Keluar</span>
            </Button>
          </div>
        </div>
      </OverlayModal>
    </aside>
  );
}