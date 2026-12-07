import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Calendar,
  Bell,
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react';
import {
  fetchDashboardData,
  fetchDataBarangData,
} from '../../data/dummyInventory';
import './Topbar.css';

const defaultNotifications = [
  {
    id: 'notif-1',
    type: 'expired',
    title: 'Susu Kental Manis sudah kadaluwarsa',
    detail: 'Lewat 4 hari · 12 kaleng masih di rak',
    time: '5 mnt',
    unread: true,
  },
  {
    id: 'notif-2',
    type: 'expired',
    title: 'Sosis Siap Makan sudah kadaluwarsa',
    detail: 'Lewat 2 hari · 5 bungkus',
    time: '1 jam',
    unread: true,
  },
  {
    id: 'notif-3',
    type: 'warning',
    title: 'Kecap Manis 520 ml mendekati kadaluwarsa',
    detail: '7 hari lagi · 18 botol',
    time: '3 jam',
    unread: true,
  },
  {
    id: 'notif-4',
    type: 'success',
    title: 'Barang masuk berhasil dicatat',
    detail: 'Mi Instan Goreng +80 bungkus',
    time: 'Kemarin',
    unread: true,
  },
];

export default function Topbar({
  title,
  subtitle,
  searchValue,
  onSearchChange,
  dateLabel,
  notifications = [],
}) {
  
  const navigate = useNavigate();
  const searchInputRef = useRef(null);
  const searchContainerRef = useRef(null);
  const wrapperRef = useRef(null);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [internalSearch, setInternalSearch] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const [currentDate, setCurrentDate] = useState(() => new Date());

  useEffect(() => {
    const dateInterval = setInterval(() => {
      setCurrentDate(new Date());
    }, 60000);

    return () => clearInterval(dateInterval);
  }, []);

  const formattedDate = currentDate.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const activeSearchValue =
    onSearchChange !== undefined ? searchValue : internalSearch;

  const [liveProducts, setLiveProducts] = useState([]);

useEffect(() => {
  let isMounted = true;
  fetchDataBarangData()
    .then((res) => {
      if (isMounted && Array.isArray(res?.items)) {
        setLiveProducts(res.items);
      }
    })
    .catch(() => {
      if (isMounted) setLiveProducts([]);
    });

  return () => {
    isMounted = false;
  };
}, []);

const searchResults = useMemo(() => {
  const keyword = activeSearchValue.trim().toLowerCase();
  if (!keyword) return [];

  return liveProducts
    .filter(
      (item) =>
        String(item.name || '').toLowerCase().includes(keyword) ||
        String(item.category || '').toLowerCase().includes(keyword) ||
        String(item.code || item.id || '').toLowerCase().includes(keyword)
    )
    .slice(0, 6);
}, [activeSearchValue, liveProducts]);

const READ_STORAGE_KEY = 'sembakotrack_read_notifs';

const getSavedReadIds = () => {
  try {
    const raw = localStorage.getItem(READ_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveReadIds = (ids) => {
  try {
    localStorage.setItem(READ_STORAGE_KEY, JSON.stringify([...new Set(ids)]));
  } catch {
    // abaikan jika storage penuh
  }
};

const [notifItems, setNotifItems] = useState([]);

useEffect(() => {
  let isMounted = true;

  fetchDashboardData()
    .then((res) => {
      if (!isMounted) return;
      const attentionList = res.dashboardNeedsAttention || [];
      const readIds = getSavedReadIds();

      const mapped = attentionList.slice(0, 5).map((item, idx) => {
        const notifId = String(item.id || `notif-${idx}`);
        const isExpired =
          String(item.status || '').toLowerCase() === 'kadaluwarsa';
        const hasRemaining = item.remaining && item.remaining !== '-';
        const extraInfo = hasRemaining ? item.remaining : item.meta;

        return {
          id: notifId,
          type: isExpired ? 'expired' : 'warning',
          title: `${item.name} ${isExpired ? 'sudah kadaluwarsa' : 'mendekati kadaluwarsa'}`,
          detail: extraInfo ? `${extraInfo} · ${item.status}` : item.status,
          time: 'Hari ini',
          unread: !readIds.includes(notifId),
        };
      });

      setNotifItems(mapped);
    })
    .catch(() => {
      if (isMounted) setNotifItems([]);
    });

  return () => {
    isMounted = false;
  };
}, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
        if (activeSearchValue.trim()) {
          setIsSearchOpen(true);
        }
      }
      if (event.key === 'Escape') {
        setIsNotifOpen(false);
        setIsSearchOpen(false);
      }
    };

    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsNotifOpen(false);
      }
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target)
      ) {
        setIsSearchOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [activeSearchValue]);

  const handleSearchInputChange = (event) => {
    if (typeof onSearchChange === 'function') {
      onSearchChange(event);
    } else {
      setInternalSearch(event.target.value);
    }
    setIsSearchOpen(Boolean(event.target.value.trim()));
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const trimmed = activeSearchValue.trim();
    setIsSearchOpen(false);
    if (trimmed) {
      navigate(`/data-barang?search=${encodeURIComponent(trimmed)}`, {
        state: { searchQuery: trimmed },
      });
    } else {
      navigate('/data-barang');
    }
  };

  const handleSelectSearchItem = (item) => {
    setIsSearchOpen(false);
    if (typeof onSearchChange === 'function') {
      onSearchChange({ target: { value: '' } });
    } else {
      setInternalSearch('');
    }
    if (item?.id) {
      navigate(`/data-barang/${item.id}`);
      return;
    }
    navigate(`/data-barang?search=${encodeURIComponent(item?.name || '')}`);
  };

  const unreadCount = notifItems.filter((n) => n.unread).length;
  const displayBadge = unreadCount;

  const handleMarkAllRead = () => {
    const currentIds = notifItems.map((entry) => String(entry.id));
    saveReadIds([...getSavedReadIds(), ...currentIds]);
    setNotifItems((prev) =>
      prev.map((entry) => ({ ...entry, unread: false }))
    );
  };

  const handleMarkSingleRead = (id) => {
    saveReadIds([...getSavedReadIds(), String(id)]);
    setNotifItems((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, unread: false } : entry
      )
    );
  };

  const renderNotifIcon = (type) => {
    if (type === 'warning') {
      return (
        <span className="st-topbar-notif-icon st-topbar-notif-icon--warning" aria-hidden="true">
          <CalendarClock size={15} />
        </span>
      );
    }
    if (type === 'success') {
      return (
        <span className="st-topbar-notif-icon st-topbar-notif-icon--success" aria-hidden="true">
          <CheckCircle2 size={15} />
        </span>
      );
    }
    return (
      <span className="st-topbar-notif-icon st-topbar-notif-icon--expired" aria-hidden="true">
        <AlertTriangle size={15} />
      </span>
    );
  };

  return (
    <header className="st-topbar">
      <div className="st-topbar-titles">
        <h1 className="st-topbar-title">{title}</h1>
        {subtitle && <p className="st-topbar-subtitle">{subtitle}</p>}
      </div>

      <div className="st-topbar-actions">
        <div className="st-topbar-search-wrapper" ref={searchContainerRef}>
          <form className="st-topbar-search" onSubmit={handleSearchSubmit}>
            <Search size={15} className="st-topbar-search-icon" />
            <input
              ref={searchInputRef}
              type="search"
              value={activeSearchValue}
              onChange={handleSearchInputChange}
              onFocus={() => {
                if (activeSearchValue.trim()) {
                  setIsSearchOpen(true);
                }
              }}
              placeholder="Cari barang.."
              aria-label="Cari barang"
              className="st-topbar-search-input"
            />
            <span className="st-topbar-shortcut">Ctrl K</span>
          </form>

          {isSearchOpen && activeSearchValue.trim() && (
            <div
              className="st-topbar-search-popover"
              role="listbox"
              aria-label="Hasil pencarian barang"
            >
              {searchResults.length > 0 ? (
                <>
                  {searchResults.map((item) => (
                    <button
                      key={item.id || item.name}
                      type="button"
                      className="st-topbar-search-item"
                      onClick={() => handleSelectSearchItem(item)}
                    >
                      <div className="st-topbar-search-item-main">
                        <strong>{item.name}</strong>
                        <span>{item.category || 'Barang Toko'}</span>
                      </div>
                      <span className="st-topbar-search-item-meta">
                        {item.stock !== undefined && item.unit
                          ? `${item.stock} ${item.unit}`
                          : item.remaining || item.status || 'Lihat'}
                      </span>
                    </button>
                  ))}
                  <button
                    type="button"
                    className="st-topbar-search-all"
                    onClick={handleSearchSubmit}
                  >
                    Lihat semua hasil untuk &ldquo;{activeSearchValue.trim()}&rdquo; di Data Barang
                  </button>
                </>
              ) : (
                <div className="st-topbar-search-empty">
                  <span>
                    Tidak ada barang cocok dengan &ldquo;{activeSearchValue.trim()}&rdquo;.
                  </span>
                  <button
                    type="button"
                    className="st-topbar-search-all"
                    onClick={handleSearchSubmit}
                  >
                    Cari di Data Barang
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="st-topbar-date">
          <Calendar size={15} className="st-topbar-date-icon" />
          <span>{formattedDate}</span>
        </div>

        <div className="st-topbar-notif-wrapper" ref={wrapperRef}>
          <button
            type="button"
            className="st-topbar-notif-btn"
            aria-label="Notifikasi"
            aria-expanded={isNotifOpen}
            onClick={() => setIsNotifOpen((prev) => !prev)}
          >
            <Bell size={16} />
            {displayBadge > 0 && (
              <span className="st-topbar-notif-badge">{displayBadge}</span>
            )}
          </button>

          {isNotifOpen && (
            <div
              className="st-topbar-notif-popover"
              role="region"
              aria-label="Notifikasi"
            >
              <div className="st-topbar-notif-head">
                <div className="st-topbar-notif-head-left">
                  <span className="st-topbar-notif-heading">Notifikasi</span>
                  {unreadCount > 0 && (
                    <span className="st-topbar-notif-pill">{unreadCount} baru</span>
                  )}
                </div>
                <button
                  type="button"
                  className="st-topbar-notif-mark-read"
                  onClick={handleMarkAllRead}
                >
                  Tandai dibaca
                </button>
              </div>

              <ul className="st-topbar-notif-list">
                {notifItems.map((item) => (
                  <li
                    key={item.id}
                    className={`st-topbar-notif-item ${item.unread ? 'is-unread' : ''}`}
                    onClick={() => handleMarkSingleRead(item.id)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        handleMarkSingleRead(item.id);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`${item.title}, ${item.unread ? 'belum dibaca' : 'sudah dibaca'}`}
                    style={{ cursor: 'pointer' }}
                  >
                    {renderNotifIcon(item.type)}
                    <div className="st-topbar-notif-content">
                      <div className="st-topbar-notif-row-top">
                        <strong className="st-topbar-notif-title">{item.title}</strong>
                        <span className="st-topbar-notif-time">{item.time}</span>
                      </div>
                      <span className="st-topbar-notif-detail">{item.detail}</span>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="st-topbar-notif-footer">
                <button
                  type="button"
                  className="st-topbar-notif-footer-btn"
                  onClick={() => {
                    setIsNotifOpen(false);
                    navigate('/kadaluwarsa');
                  }}
                >
                  <ChevronRight size={14} />
                  <span>Lihat semua kadaluwarsa</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}