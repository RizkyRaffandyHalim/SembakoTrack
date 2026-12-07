import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Store,
  User,
  Lock,
  Eye,
  EyeOff,
  Check,
  TrendingUp,
  AlertTriangle,
} from 'lucide-react';
import Input from '../../components/Input/Input';
import Button from '../../components/Button/Button';
import { api } from '../../services/api';
import './LoginPage.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);


  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!username.trim() || !password.trim()) {
      setFeedbackMessage('Nama pengguna dan kata sandi wajib diisi.');
      return;
    }

    setFeedbackMessage('');
    setIsLoading(true);

    try {
      const response = await api.login(username.trim(), password);

      // Simpan data sesi pengguna dari backend SQLite
      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem('st_token', response.token);
      storage.setItem('st_user', JSON.stringify(response.user));
      
      navigate('/dashboard', {
        state: {
          loggedInUser: response.user.fullName || response.user.username,
          rememberMe,
        },
      });
    } catch (error) {
      setFeedbackMessage(
        error.message || 'Gagal terhubung ke server backend. Pastikan server menyala.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = (event) => {
    event.preventDefault();
    setFeedbackMessage('Gunakan akun bawaan database (admin / admin123) untuk masuk.');
  };

  return (
    <div className="st-login-page">
      <div className="st-login-card">
        <section className="st-login-showcase" aria-label="Informasi SembakoTrack">
          <div className="st-login-brand-row">
            <div className="st-login-brand-pill">
              <span className="st-login-brand-icon">
                <Store size={15} />
              </span>
              <span>SembakoTrack</span>
            </div>
          </div>

          <div className="st-login-showcase-middle">
            <div className="st-login-tag-row">
              <div className="st-login-tag">
                <span className="st-login-tag-dot" />
                <span>Sistem informasi toko sembako</span>
              </div>
            </div>

            <h1 className="st-login-headline">
              Stok rapi, kadaluwarsa terpantau!
            </h1>

            <p className="st-login-description">
              Catat barang masuk dan keluar dalam hitungan detik. SembakoTrack menghitung stok otomatis dan mengingatkan barang yang hampir kadaluwarsa.
            </p>

            <ul className="st-login-features">
              <li>
                <Check size={14} />
                <span>Stok otomatis</span>
              </li>
              <li>
                <Check size={14} />
                <span>Peringatan kadaluwarsa</span>
              </li>
              <li>
                <Check size={14} />
                <span>Riwayat lengkap</span>
              </li>
            </ul>
          </div>

          <div className="st-login-showcase-bottom">
            <div className="st-login-metric-box">
              <span className="st-login-metric-label">Total stok hari ini</span>
              <strong className="st-login-metric-value">2.450 unit</strong>
              <span className="st-login-metric-delta">
                <TrendingUp size={13} />
                <span>+6% dari minggu lalu</span>
              </span>
            </div>

            <div className="st-login-alert-box">
              <span className="st-login-alert-icon">
                <AlertTriangle size={15} />
              </span>
              <div className="st-login-alert-text">
                <strong>Kecap Manis 520 ml</strong>
                <span>Kadaluwarsa 7 hari lagi</span>
              </div>
            </div>
          </div>
        </section>

        <section className="st-login-form-panel" aria-label="Form Masuk">
          <div className="st-login-form-inner">
            <div className="st-login-form-header">
              <div className="st-login-form-badge">
                <Store size={18} />
              </div>
              <h2 className="st-login-title">Masuk ke akun toko</h2>
              <p className="st-login-subtitle">
                Selamat datang, Pak Affan. Silakan masuk terlebih dahulu.
              </p>
            </div>

            <form className="st-login-form" onSubmit={handleSubmit}>
              <Input
                id="username"
                label="Nama Pengguna"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan nama pengguna"
                leftIcon={<User size={15} />}
                focused={true}
                required={true}
              />

              <Input
                id="password"
                label="Kata Sandi"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                leftIcon={<Lock size={15} />}
                rightElement={
                  <button
                    type="button"
                    className="st-password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                }
                required={true}
              />

              <div className="st-login-options">
                <label className="st-remember-checkbox">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="st-remember-input"
                  />
                  <span className={`st-remember-box ${rememberMe ? 'is-checked' : ''}`}>
                    {rememberMe && <Check size={12} />}
                  </span>
                  <span>Ingat saya</span>
                </label>

                <a
                  href="#lupa-kata-sandi"
                  className="st-forgot-link"
                  onClick={handleForgotPassword}
                >
                  Lupa kata sandi?
                </a>
              </div>

              {feedbackMessage && (
                <p className="st-login-feedback" role="status">
                  {feedbackMessage}
                </p>
              )}

              <Button type="submit" className="st-login-submit-btn">
                Masuk
              </Button>
            </form>

            <p className="st-login-footer-note">
              <span className="st-footer-dot" />
              <span>Prototipe akademik · Kelompok 2 Manajemen Proyek UNJ</span>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}