import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import LoginPage from './pages/Login/LoginPage';
import DashboardPage from './pages/Dashboard/DashboardPage';
import DataBarangPage from './pages/DataBarang/DataBarangPage';
import DetailBarangPage from './pages/DetailBarang/DetailBarangPage';
import BarangMasukPage from './pages/BarangMasuk/BarangMasukPage';
import BarangKeluarPage from './pages/BarangKeluar/BarangKeluarPage';
import KadaluwarsaPage from './pages/Kadaluwarsa/KadaluwarsaPage';
import RiwayatStokPage from './pages/RiwayatStok/RiwayatStokPage';
import LaporanPage from './pages/Laporan/LaporanPage';
import PengaturanPage from './pages/Pengaturan/PengaturanPage';

function PlaceholderPage({ title }) {
  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid var(--color-border-default)',
        borderRadius: '14px',
        padding: '24px',
      }}
    >
      <h2 style={{ margin: '0 0 8px' }}>{title}</h2>
      <p style={{ margin: 0, color: 'var(--color-text-secondary)' }}>
        Halaman {title} akan diimplementasikan pada tahap berikutnya.
      </p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />

        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/data-barang" element={<DataBarangPage />} />
          <Route path="/data-barang/:id" element={<DetailBarangPage />} />
          <Route path="/barang-masuk" element={<BarangMasukPage />} />
          <Route path="/barang-keluar" element={<BarangKeluarPage />} />
          <Route path="/kadaluwarsa" element={<KadaluwarsaPage />} />
          <Route path="/riwayat-stok" element={<RiwayatStokPage />} />
          <Route path="/laporan" element={<LaporanPage />} />
          <Route path="/pengaturan" element={<PengaturanPage />} />
          <Route path="/laporan" element={<PlaceholderPage title="Laporan" />} />
          <Route
            path="/pengaturan"
            element={<PlaceholderPage title="Pengaturan" />}
          />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}