import { useEffect, useRef, useState } from 'react';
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
import { notificationsApi, productsApi } from '../../api/inventoryApi';
import './Topbar.css';

export default function Topbar({
  title,
  subtitle,
  searchValue = '',
  onSearchChange,
  notifications = null,
}) {
  const navigate = useNavigate();
  const searchInputRef = useRef(null);
  const searchContainerRef = useRef(null);
  const wrapperRef = useRef(null);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [internalSearch, setInternalSearch] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [notifItems, setNotifItems] = useState(() =>
    Array.isArray(notifications) ? notifications : []
  );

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

  useEffect(() => {
    const keyword = activeSearchValue.trim();
    if (!keyword) return undefined;

    let active = true;
    const timer = setTimeout(() => {
      productsApi
        .search(keyword, 6)
        .then((items) => {
          if (active) setSearchResults(Array.isArray(items) ? items : []);
        })
        .catch(() => {
          if (active) setSearchResults([]);
        });
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [activeSearchValue]);

  useEffect(() => {
    if (Array.isArray(notifications)) return undefined;
    let active = true;
    notificationsApi
      .list()
      .then((data) => {
        if (active && Array.isArray(data?.items)) {
          setNotifItems(data.items);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [notifications]);

  const effectiveNotifItems = Array.isArray(notifications)
    ? notifications
    : notifItems;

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

  const unreadCount = effectiveNotifItems.filter((n) => n.unread !== false).length;
  const displayBadge = unreadCount;

  const handleMarkAllRead = () => {
    notificationsApi.markAllRead().catch(() => {});
    setNotifItems((prev) =>
      prev.map((entry) => ({ ...entry, unread: false }))
    );
  };

  const handleMarkSingleRead = (id) => {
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
                {effectiveNotifItems.map((item) => (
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