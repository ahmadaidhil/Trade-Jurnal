import { useState, useMemo } from 'react';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Target,
  Percent,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  PlusCircle,
  Calendar,
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { getTrades, getUser } from '../utils/storage';
import { getTradeStats, generateEquityCurve } from '../utils/calculations';
import StatCard from '../components/StatCard';
import './Dashboard.css';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip__label">{label}</p>
      <p className="chart-tooltip__value">
        <span style={{ color: 'var(--accent-primary)' }}>Equity: </span>
        <strong>{payload[0].value?.toLocaleString()}</strong>
      </p>
    </div>
  );
};

export default function Dashboard() {
  const navigate = useNavigate();
  const user = getUser();

  const [dateFilter, setDateFilter] = useState({ from: '', to: '' });

  const trades = useMemo(() => {
    let all = getTrades();
    if (dateFilter.from) {
      all = all.filter(t => new Date(t.exitTime) >= new Date(dateFilter.from));
    }
    if (dateFilter.to) {
      const end = new Date(dateFilter.to);
      end.setHours(23, 59, 59);
      all = all.filter(t => new Date(t.exitTime) <= end);
    }
    return all.sort((a, b) => new Date(a.exitTime) - new Date(b.exitTime));
  }, [dateFilter]);

  const stats = useMemo(() => getTradeStats(trades, user?.initialCapital || 10000), [trades, user]);
  const equityCurve = useMemo(
    () => generateEquityCurve(trades, user?.initialCapital || 10000),
    [trades, user]
  );

  const recentTrades = useMemo(
    () => [...trades].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
    [trades]
  );

  return (
    <div className="page dashboard">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            Selamat datang, {user?.name || 'Trader'}! Berikut ringkasan performa Anda.
          </p>
        </div>
        <div className="dashboard__actions">
          <div className="dashboard__date-filter">
            <Calendar size={16} />
            <input
              type="date"
              className="form-input"
              value={dateFilter.from}
              onChange={e => setDateFilter({ ...dateFilter, from: e.target.value })}
              placeholder="Dari"
            />
            <span className="text-muted">—</span>
            <input
              type="date"
              className="form-input"
              value={dateFilter.to}
              onChange={e => setDateFilter({ ...dateFilter, to: e.target.value })}
              placeholder="Sampai"
            />
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/add-trade')}>
            <PlusCircle size={18} />
            Tambah Trade
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="dashboard__stats">
        <StatCard
          icon={BarChart3}
          label="Total Trades"
          value={stats.totalTrades}
          sub={`${stats.wins}W / ${stats.losses}L`}
          className="stagger-1"
        />
        <StatCard
          icon={Percent}
          label="Win Rate"
          value={`${stats.winRate}%`}
          sub={stats.winRate >= 50 ? 'Di atas rata-rata' : 'Perlu perbaikan'}
          trend={stats.winRate >= 50 ? 'up' : 'down'}
          className="stagger-2"
        />
        <StatCard
          icon={stats.totalPL >= 0 ? TrendingUp : TrendingDown}
          label="Total P/L"
          value={`${stats.totalPL >= 0 ? '+' : ''}${stats.totalPL.toLocaleString()}`}
          trend={stats.totalPL >= 0 ? 'up' : 'down'}
          className="stagger-3"
        />
        <StatCard
          icon={Activity}
          label="Profit Factor"
          value={stats.profitFactor === Infinity ? '∞' : stats.profitFactor.toFixed(2)}
          sub={stats.profitFactor >= 1.5 ? 'Bagus!' : stats.profitFactor > 0 ? 'Perlu ditingkatkan' : '-'}
          trend={stats.profitFactor >= 1.5 ? 'up' : 'down'}
          className="stagger-4"
        />
        <StatCard
          icon={Target}
          label="Avg Risk/Reward"
          value={`${stats.avgRR.toFixed(2)}R`}
          sub={stats.avgRR >= 1.5 ? 'Target tercapai' : 'Di bawah 1.5R'}
          trend={stats.avgRR >= 1.5 ? 'up' : 'down'}
          className="stagger-5"
        />
        <StatCard
          icon={TrendingDown}
          label="Max Drawdown"
          value={`${stats.maxDrawdown.maxDrawdownPercent}%`}
          sub={`${stats.maxDrawdown.maxDrawdown.toLocaleString()} nominal`}
          trend="down"
          className="stagger-6"
        />
      </div>

      {/* Charts Row */}
      <div className="dashboard__charts">
        {/* Equity Curve */}
        <div className="card dashboard__equity-chart animate-slide-up stagger-2">
          <div className="card-header">
            <h3 className="card-title">📈 Equity Curve</h3>
          </div>
          {trades.length > 0 ? (
            <div className="dashboard__chart-container">
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={equityCurve}>
                  <defs>
                    <linearGradient id="equityGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                  />
                  <YAxis
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                    tickFormatter={(v) => v.toLocaleString()}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="equity"
                    stroke="var(--accent-primary)"
                    strokeWidth={2}
                    fill="url(#equityGrad)"
                    dot={false}
                    activeDot={{ r: 6, fill: 'var(--accent-primary)', stroke: 'var(--bg-primary)', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '40px 20px' }}>
              <TrendingUp size={48} />
              <h3>Belum Ada Data</h3>
              <p>Mulai catat trade pertama Anda untuk melihat equity curve.</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Trades */}
      <div className="card dashboard__recent animate-slide-up stagger-3">
        <div className="card-header">
          <h3 className="card-title">🕐 Trade Terakhir</h3>
          {trades.length > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/trades')}>
              Lihat Semua <ArrowUpRight size={14} />
            </button>
          )}
        </div>
        {recentTrades.length > 0 ? (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Instrumen</th>
                  <th>Arah</th>
                  <th>Entry</th>
                  <th>Exit</th>
                  <th>P/L</th>
                  <th>RR</th>
                  <th>Strategi</th>
                </tr>
              </thead>
              <tbody>
                {recentTrades.map(trade => (
                  <tr key={trade.id} onClick={() => navigate('/trades')} style={{ cursor: 'pointer' }}>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                      {trade.instrument}
                    </td>
                    <td>
                      <span className={`badge ${trade.direction === 'buy' ? 'badge-buy' : 'badge-sell'}`}>
                        {trade.direction === 'buy' ? '↑ BUY' : '↓ SELL'}
                      </span>
                    </td>
                    <td className="text-mono">{trade.entryPrice}</td>
                    <td className="text-mono">{trade.exitPrice}</td>
                    <td>
                      <span className={trade.profitLoss >= 0 ? 'text-profit' : 'text-loss'}>
                        <span className="text-mono">
                          {trade.profitLoss >= 0 ? '+' : ''}{trade.profitLoss?.toFixed(2)}
                        </span>
                      </span>
                    </td>
                    <td className="text-mono">{trade.riskRewardRatio?.toFixed(2)}R</td>
                    <td>
                      {trade.strategyTag && (
                        <span className="badge badge-info">{trade.strategyTag}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <PlusCircle size={48} />
            <h3>Belum Ada Trade</h3>
            <p>Klik "Tambah Trade" untuk mulai mencatat transaksi Anda.</p>
            <button
              className="btn btn-primary mt-4"
              onClick={() => navigate('/add-trade')}
            >
              <PlusCircle size={18} />
              Tambah Trade Pertama
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
