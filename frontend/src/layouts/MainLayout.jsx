import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar/Sidebar';
import './MainLayout.css';

export default function MainLayout() {
  return (
    <div className="st-main-layout">
      <Sidebar />
      <main className="st-main-content">
        <Outlet />
      </main>
    </div>
  );
}