import { useState } from 'react';
import { BarChart3, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { registerUser, loginUser, setUser } from '../utils/storage';
import './LoginPage.css';

export default function LoginPage({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    tradingType: 'forex',
    initialCapital: '10000',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      try {
        if (isRegister) {
          if (!form.name || !form.email || !form.password) {
            setError('Semua field wajib diisi.');
            setLoading(false);
            return;
          }
          if (form.password.length < 6) {
            setError('Password minimal 6 karakter.');
            setLoading(false);
            return;
          }
          const user = registerUser(form);
          setUser({ ...user, isLoggedIn: true });
          onLogin({ ...user, isLoggedIn: true });
        } else {
          if (!form.email || !form.password) {
            setError('Email dan password wajib diisi.');
            setLoading(false);
            return;
          }
          const result = loginUser(form.email, form.password);
          if (!result.success) {
            setError(result.error);
            setLoading(false);
            return;
          }
          setUser({ ...result.user, isLoggedIn: true });
          onLogin({ ...result.user, isLoggedIn: true });
        }
      } catch (err) {
        setError('Terjadi kesalahan. Silakan coba lagi.');
      }
      setLoading(false);
    }, 500);
  };

  return (
    <div className="login-page">
      {/* Ambient background */}
      <div className="login-page__bg">
        <div className="login-page__orb login-page__orb--1" />
        <div className="login-page__orb login-page__orb--2" />
        <div className="login-page__orb login-page__orb--3" />
      </div>

      <div className="login-card animate-scale-in">
        {/* Brand */}
        <div className="login-card__brand">
          <div className="login-card__logo">
            <BarChart3 size={32} />
          </div>
          <h1 className="login-card__title">TradeJournal</h1>
          <p className="login-card__subtitle">
            {isRegister
              ? 'Buat akun dan mulai perjalanan trading Anda'
              : 'Catat, analisis, dan tingkatkan trading Anda'}
          </p>
        </div>

        {/* Tabs */}
        <div className="login-card__tabs">
          <button
            className={`login-card__tab ${!isRegister ? 'login-card__tab--active' : ''}`}
            onClick={() => { setIsRegister(false); setError(''); }}
          >
            Masuk
          </button>
          <button
            className={`login-card__tab ${isRegister ? 'login-card__tab--active' : ''}`}
            onClick={() => { setIsRegister(true); setError(''); }}
          >
            Daftar
          </button>
        </div>

        {/* Form */}
        <form className="login-card__form" onSubmit={handleSubmit}>
          {isRegister && (
            <div className="form-group animate-slide-down">
              <label className="form-label">Nama Lengkap</label>
              <input
                className="form-input"
                type="text"
                name="name"
                placeholder="Nama Anda"
                value={form.name}
                onChange={handleChange}
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              className="form-input"
              type="email"
              name="email"
              placeholder="trader@email.com"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="login-card__password-wrapper">
              <input
                className="form-input"
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Minimal 6 karakter"
                value={form.password}
                onChange={handleChange}
              />
              <button
                type="button"
                className="login-card__password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {isRegister && (
            <>
              <div className="form-row animate-slide-down">
                <div className="form-group">
                  <label className="form-label">Jenis Trading</label>
                  <select
                    className="form-select"
                    name="tradingType"
                    value={form.tradingType}
                    onChange={handleChange}
                  >
                    <option value="forex">Forex</option>
                    <option value="saham">Saham</option>
                    <option value="crypto">Crypto</option>
                    <option value="futures">Futures</option>
                    <option value="lainnya">Lainnya</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Modal Awal</label>
                  <input
                    className="form-input"
                    type="number"
                    name="initialCapital"
                    placeholder="10000"
                    value={form.initialCapital}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </>
          )}

          {error && (
            <div className="login-card__error animate-slide-down">
              {error}
            </div>
          )}

          <button
            className="btn btn-primary btn-lg w-full"
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <span className="login-card__spinner" />
            ) : (
              <>
                {isRegister ? 'Buat Akun' : 'Masuk'}
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="login-card__footer">
          <p>
            {isRegister ? 'Sudah punya akun?' : 'Belum punya akun?'}
            <button
              className="login-card__switch"
              onClick={() => { setIsRegister(!isRegister); setError(''); }}
            >
              {isRegister ? 'Masuk di sini' : 'Daftar sekarang'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
