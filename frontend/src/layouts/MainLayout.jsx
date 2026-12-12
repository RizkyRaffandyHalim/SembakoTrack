import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu, Store } from 'lucide-react';
import Sidebar from '../components/Sidebar/Sidebar';
import './MainLayout.css';

export default function MainLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="st-main-layout">
      <header className="st-mobile-header">
        <button
          type="button"
          className="st-mobile-menu-btn"
          aria-label="Buka menu navigasi"
          aria-expanded={isMobileMenuOpen}
          onClick={() => setIsMobileMenuOpen(true)}
        >
          <Menu size={20} />
        </button>
        <div className="st-mobile-brand">
          <span className="st-mobile-brand-icon" aria-hidden="true">
            <Store size={16} />
          </span>
          <span className="st-mobile-brand-name">SembakoTrack</span>
        </div>
      </header>

      {isMobileMenuOpen && (
        <div
          className="st-sidebar-backdrop"
          aria-hidden="true"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <Sidebar
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      <main className="st-main-content">
        <Outlet />
      </main>
    </div>
  );
}