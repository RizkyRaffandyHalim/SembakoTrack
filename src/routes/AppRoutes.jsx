import { Navigate, Route, Routes } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import LoginPage from '../pages/Login/LoginPage';
import DashboardPage from '../pages/Dashboard/DashboardPage';
import DataBarangPage from '../pages/DataBarang/DataBarangPage';
import DetailBarangPage from '../pages/DetailBarang/DetailBarangPage';
import BarangMasukPage from '../pages/BarangMasuk/BarangMasukPage';
import BarangKeluarPage from '../pages/BarangKeluar/BarangKeluarPage';
import KadaluwarsaPage from '../pages/Kadaluwarsa/KadaluwarsaPage';
import RiwayatStokPage from '../pages/RiwayatStok/RiwayatStokPage';
import LaporanPage from '../pages/Laporan/LaporanPage';
import PengaturanPage from '../pages/Pengaturan/PengaturanPage';

export default function AppRoutes() {
  return (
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
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}