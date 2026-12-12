import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Store,
  User,
  Lock,
  Eye,
  EyeOff,
  Check,
  TrendingUp,
  TrendingDown,
  Minus,
  LoaderCircle,
  AlertTriangle,
} from 'lucide-react';
import Input from '../../components/Input/Input';
import Button from '../../components/Button/Button';
import { useAuth } from '../../context/authContextStore';
import { getLoginHighlightsRequest } from '../../api/authApi';
import './LoginPage.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [loginHighlights, setLoginHighlights] = useState(null);
  const [isLoadingHighlights, setIsLoadingHighlights] = useState(true);
  const [highlightsError, setHighlightsError] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectTarget = location.state?.from?.pathname || '/dashboard';

  const loadLoginHighlights = useCallback(async () => {
    setIsLoadingHighlights(true);
    setHighlightsError('');
    try {
      setLoginHighlights(await getLoginHighlightsRequest());
    } catch (error) {
      setHighlightsError(error.message || 'Gagal memuat ringkasan stok.');
    } finally {
      setIsLoadingHighlights(false);
    }
  }, []);

  useEffect(() => {
    loadLoginHighlights();
  }, [loadLoginHighlights]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      setIsError(true);
      setFeedbackMessage('Nama pengguna dan kata sandi wajib diisi.');
      return;
    }

    setIsSubmitting(true);
    setIsError(false);
    setFeedbackMessage('');

    try {
      await login({
        username: trimmedUsername,
        password,
        rememberMe,
      });
      navigate(redirectTarget, { replace: true });
    } catch (error) {
      setIsError(true);
      setFeedbackMessage(error.message || 'Gagal masuk. Periksa kembali kredensial Anda.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = (event) => {
    event.preventDefault();
    setIsError(false);
    setFeedbackMessage('Silakan hubungi pemilik toko atau ubah kata sandi melalui menu Pengaturan setelah masuk.');
  };

  const formatNumber = (value) => new Intl.NumberFormat('id-ID').format(value);
  const weeklyStockChange = loginHighlights?.weeklyStockChange ?? 0;
  const weeklyChangeIcon =
    weeklyStockChange > 0 ? (
      <TrendingUp size={13} />
    ) : weeklyStockChange < 0 ? (
      <TrendingDown size={13} />
    ) : (
      <Minus size={13} />
    );
  const weeklyChangeText =
    weeklyStockChange > 0
      ? `+${formatNumber(weeklyStockChange)} unit dalam 7 hari`
      : weeklyStockChange < 0
        ? `${formatNumber(weeklyStockChange)} unit dalam 7 hari`
        : 'Tidak berubah dalam 7 hari';
  const urgentItem = loginHighlights?.urgentItem;
  const isExpired = urgentItem?.status === 'Kadaluwarsa';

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
              <span className="st-login-metric-label">Total stok saat ini</span>
              <strong className="st-login-metric-value" aria-live="polite">
                {isLoadingHighlights
                  ? 'Memuat...'
                  : highlightsError
                    ? 'Tidak tersedia'
                    : `${formatNumber(loginHighlights.totalStock)} unit`}
              </strong>
              <span
                className={`st-login-metric-delta ${
                  weeklyStockChange < 0 ? 'is-negative' : ''
                }`}
              >
                {isLoadingHighlights ? (
                  <span>Memuat perubahan stok...</span>
                ) : highlightsError ? (
                  <>
                    <span role="alert">{highlightsError}</span>
                    <button type="button" onClick={loadLoginHighlights}>
                      Coba lagi
                    </button>
                  </>
                ) : (
                  <>
                    {weeklyChangeIcon}
                    <span>{weeklyChangeText}</span>
                  </>
                )}
              </span>
            </div>

            <div
              className={`st-login-alert-box ${
                isLoadingHighlights || highlightsError
                  ? 'is-error'
                  : urgentItem
                    ? (isExpired ? 'is-expired' : '')
                    : 'is-safe'
              }`}
              aria-live="polite"
            >
              <span className="st-login-alert-icon">
                {isLoadingHighlights ? (
                  <LoaderCircle size={15} className="st-login-alert-loader" />
                ) : urgentItem || highlightsError ? (
                  <AlertTriangle size={15} />
                ) : (
                  <Check size={15} />
                )}
              </span>
              <div className="st-login-alert-text">
                {isLoadingHighlights ? (
                  <>
                    <strong>Memuat peringatan...</strong>
                    <span>Memeriksa data stok</span>
                  </>
                ) : highlightsError ? (
                  <>
                    <strong>Data peringatan tidak tersedia</strong>
                    <span>Periksa koneksi lalu coba lagi</span>
                  </>
                ) : urgentItem ? (
                  <>
                    <strong>{urgentItem.name}</strong>
                    <span>
                      {isExpired
                        ? `Sudah kedaluwarsa · ${urgentItem.remaining.toLowerCase()}`
                        : `Kedaluwarsa ${urgentItem.remaining}`}
                    </span>
                  </>
                ) : (
                  <>
                    <strong>Tidak ada peringatan kedaluwarsa</strong>
                    <span>Tidak ada stok mendekati atau melewati batas</span>
                  </>
                )}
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
                <p
                  className="st-login-feedback"
                  role={isError ? 'alert' : 'status'}
                  style={isError ? { color: '#b91c1c' } : undefined}
                >
                  {feedbackMessage}
                </p>
              )}

              <Button
                type="submit"
                className="st-login-submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Memproses...' : 'Masuk'}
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