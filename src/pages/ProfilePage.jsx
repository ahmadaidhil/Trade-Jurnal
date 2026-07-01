import { useState } from 'react';
import { Save, User, DollarSign, TrendingUp, Shield } from 'lucide-react';
import { getUser, updateUser, getTrades } from '../utils/storage';
import { getTradeStats } from '../utils/calculations';
import './ProfilePage.css';

export default function ProfilePage() {
  const user = getUser();
  const trades = getTrades();
  const stats = getTradeStats(trades, user?.initialCapital || 10000);

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    tradingType: user?.tradingType || 'forex',
    initialCapital: user?.initialCapital?.toString() || '10000',
  });
  const [saved, setSaved] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setSaved(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateUser({
      name: form.name,
      email: form.email,
      tradingType: form.tradingType,
      initialCapital: parseFloat(form.initialCapital) || 10000,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const joinDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('id-ID', {
        day: 'numeric', month: 'long', year: 'numeric',
      })
    : '-';

  return (
    <div className="page profile-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Profil</h1>
          <p className="page-subtitle">Kelola informasi akun dan pengaturan trading Anda.</p>
        </div>
      </div>

      <div className="profile-page__layout">
        {/* Profile Card */}
        <div className="profile-page__sidebar">
          <div className="card profile-page__card animate-scale-in">
            <div className="profile-page__avatar-wrapper">
              <div className="profile-page__avatar">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <h2 className="profile-page__name">{user?.name || 'Trader'}</h2>
              <p className="profile-page__email">{user?.email || '-'}</p>
              <span className="badge badge-info">{user?.tradingType || 'forex'}</span>
            </div>

            <div className="profile-page__stats">
              <div className="profile-page__stat">
                <span className="profile-page__stat-value">{stats.totalTrades}</span>
                <span className="profile-page__stat-label">Total Trades</span>
              </div>
              <div className="profile-page__stat">
                <span className="profile-page__stat-value text-profit">{stats.winRate}%</span>
                <span className="profile-page__stat-label">Win Rate</span>
              </div>
              <div className="profile-page__stat">
                <span className={`profile-page__stat-value ${stats.totalPL >= 0 ? 'text-profit' : 'text-loss'}`}>
                  {stats.totalPL >= 0 ? '+' : ''}{stats.totalPL.toFixed(0)}
                </span>
                <span className="profile-page__stat-label">Total P/L</span>
              </div>
            </div>

            <div className="profile-page__meta">
              <div className="profile-page__meta-item">
                <Shield size={14} />
                <span>Bergabung: {joinDate}</span>
              </div>
              <div className="profile-page__meta-item">
                <DollarSign size={14} />
                <span>Modal Awal: {parseFloat(user?.initialCapital || 10000).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="profile-page__main">
          <div className="card animate-slide-up">
            <div className="card-header">
              <h3 className="card-title">
                <User size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                Edit Profil
              </h3>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group mb-4">
                <label className="form-label">Nama Lengkap</label>
                <input
                  className="form-input"
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group mb-4">
                <label className="form-label">Email</label>
                <input
                  className="form-input"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                />
              </div>

              <div className="form-row mb-4">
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
                    value={form.initialCapital}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {saved && (
                <div className="profile-page__saved animate-slide-down">
                  ✅ Profil berhasil diperbarui!
                </div>
              )}

              <button className="btn btn-primary" type="submit">
                <Save size={16} />
                Simpan Perubahan
              </button>
            </form>
          </div>

          {/* Data Info */}
          <div className="card profile-page__data-info animate-slide-up stagger-2">
            <div className="card-header">
              <h3 className="card-title">
                <TrendingUp size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                Informasi Data
              </h3>
            </div>
            <div className="profile-page__data-grid">
              <div className="profile-page__data-item">
                <span className="profile-page__data-label">Total Trade Tercatat</span>
                <span className="profile-page__data-value">{trades.length}</span>
              </div>
              <div className="profile-page__data-item">
                <span className="profile-page__data-label">Win</span>
                <span className="profile-page__data-value text-profit">{stats.wins}</span>
              </div>
              <div className="profile-page__data-item">
                <span className="profile-page__data-label">Loss</span>
                <span className="profile-page__data-value text-loss">{stats.losses}</span>
              </div>
              <div className="profile-page__data-item">
                <span className="profile-page__data-label">Profit Factor</span>
                <span className="profile-page__data-value">
                  {stats.profitFactor === Infinity ? '∞' : stats.profitFactor.toFixed(2)}
                </span>
              </div>
              <div className="profile-page__data-item">
                <span className="profile-page__data-label">Avg Risk/Reward</span>
                <span className="profile-page__data-value">{stats.avgRR.toFixed(2)}R</span>
              </div>
              <div className="profile-page__data-item">
                <span className="profile-page__data-label">Penyimpanan</span>
                <span className="profile-page__data-value">localStorage (Browser)</span>
              </div>
            </div>
            <p className="text-muted" style={{ fontSize: '0.8rem', marginTop: '12px' }}>
              ⚠️ Data disimpan di browser Anda. Menghapus data browser akan menghapus semua data trading.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
