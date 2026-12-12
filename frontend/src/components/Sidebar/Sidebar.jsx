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
  X,
} from 'lucide-react';
import OverlayModal from '../OverlayModal/OverlayModal';
import Button from '../Button/Button';
import { useAuth } from '../../context/authContextStore';
import { dashboardApi } from '../../api/inventoryApi';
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

export default function Sidebar({ isOpen = false, onClose }) {
  const navigate = useNavigate();
  const { user, store, logout } = useAuth();
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [quickCounts, setQuickCounts] = useState({ mendekati: 0, kadaluwarsa: 0 });

  useEffect(() => {
    let active = true;
    dashboardApi
      .getSummary()
      .then((data) => {
        if (!active || !data?.quickCounts) return;
        setQuickCounts({
          mendekati: data.quickCounts.mendekati || 0,
          kadaluwarsa: data.quickCounts.kadaluwarsa || 0,
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const activeProfile = {
    appName: store?.appName || 'SembakoTrack',
    storeName: store?.storeName || 'Toko Bapak Affan',
    ownerName: user?.ownerName || 'Bapak Affan',
    roleLabel: user?.roleLabel || 'Pemilik Toko',
    initials: user?.initials || 'BA',
  };

  const expiredCount = quickCounts.kadaluwarsa;

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    await logout();
    setIsLoggingOut(false);
    setIsLogoutOpen(false);
    navigate('/login', { replace: true });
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
              onClick={onClose}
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
    <aside className={`st-sidebar ${isOpen ? 'is-open' : ''}`.trim()}>
      <div className="st-sidebar-brand">
        <span className="st-sidebar-brand-icon" aria-hidden="true">
          <Store size={18} />
        </span>
        <div className="st-sidebar-brand-text">
          <div className="st-sidebar-app-name">{activeProfile.appName}</div>
          <div className="st-sidebar-store-name">{activeProfile.storeName}</div>
        </div>
        <button
          type="button"
          className="st-sidebar-close-btn"
          aria-label="Tutup menu"
          onClick={onClose}
        >
          <X size={18} />
        </button>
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
          {quickCounts.mendekati} barang mendekati dan {quickCounts.kadaluwarsa} barang sudah kadaluwarsa.
        </p>
        <NavLink to="/kadaluwarsa" className="st-sidebar-alert-link">
          <span>Periksa sekarang</span>
          <ChevronRight size={14} />
        </NavLink>
      </div>

      <div className="st-sidebar-profile">
        <span className="st-sidebar-avatar">{activeProfile.initials}</span>
        <div className="st-sidebar-user-info">
          <div className="st-sidebar-user-name">{activeProfile.ownerName}</div>
          <div className="st-sidebar-user-role">{activeProfile.roleLabel}</div>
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
              disabled={isLoggingOut}
            >
              <LogOut size={15} />
              <span>{isLoggingOut ? 'Keluar...' : 'Keluar'}</span>
            </Button>
          </div>
        </div>
      </OverlayModal>
    </aside>
  );
}