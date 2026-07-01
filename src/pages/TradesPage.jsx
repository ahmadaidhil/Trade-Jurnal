import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  ArrowUpDown,
  Eye,
  Edit3,
  Trash2,
  ChevronUp,
  ChevronDown,
  PlusCircle,
  Download,
  TrendingUp,
} from 'lucide-react';
import { getTrades, deleteTrade, STRATEGY_TAGS, EMOTION_TAGS } from '../utils/storage';
import TradeDetailModal from '../components/TradeDetailModal';
import ConfirmDialog from '../components/ConfirmDialog';
import './TradesPage.css';

export default function TradesPage() {
  const navigate = useNavigate();
  const [trades, setTrades] = useState(getTrades());
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    instrument: '',
    strategy: '',
    emotion: '',
    direction: '',
    result: '', // profit / loss / all
  });
  const [sortKey, setSortKey] = useState('exitTime');
  const [sortDir, setSortDir] = useState('desc');
  const [selectedTrade, setSelectedTrade] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const filteredTrades = useMemo(() => {
    let result = [...trades];

    // Search
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(t =>
        t.instrument?.toLowerCase().includes(q) ||
        t.notes?.toLowerCase().includes(q) ||
        t.strategyTag?.toLowerCase().includes(q)
      );
    }

    // Filters
    if (filters.dateFrom) {
      result = result.filter(t => new Date(t.exitTime) >= new Date(filters.dateFrom));
    }
    if (filters.dateTo) {
      const end = new Date(filters.dateTo);
      end.setHours(23, 59, 59);
      result = result.filter(t => new Date(t.exitTime) <= end);
    }
    if (filters.instrument) {
      result = result.filter(t =>
        t.instrument?.toLowerCase().includes(filters.instrument.toLowerCase())
      );
    }
    if (filters.strategy) {
      result = result.filter(t => t.strategyTag === filters.strategy);
    }
    if (filters.emotion) {
      result = result.filter(t => t.emotionTag === filters.emotion);
    }
    if (filters.direction) {
      result = result.filter(t => t.direction === filters.direction);
    }
    if (filters.result === 'profit') {
      result = result.filter(t => t.profitLoss > 0);
    } else if (filters.result === 'loss') {
      result = result.filter(t => t.profitLoss < 0);
    }

    // Sort
    result.sort((a, b) => {
      let valA = a[sortKey];
      let valB = b[sortKey];

      if (sortKey === 'exitTime' || sortKey === 'entryTime' || sortKey === 'createdAt') {
        valA = new Date(valA || 0).getTime();
        valB = new Date(valB || 0).getTime();
      } else if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = (valB || '').toLowerCase();
      }

      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [trades, search, filters, sortKey, sortDir]);

  const handleDelete = (id) => {
    deleteTrade(id);
    setTrades(getTrades());
    setDeleteTarget(null);
  };

  const clearFilters = () => {
    setFilters({
      dateFrom: '',
      dateTo: '',
      instrument: '',
      strategy: '',
      emotion: '',
      direction: '',
      result: '',
    });
    setSearch('');
  };

  const activeFilterCount = Object.values(filters).filter(v => v !== '').length;

  const SortIcon = ({ columnKey }) => {
    if (sortKey !== columnKey) return <ArrowUpDown size={12} style={{ opacity: 0.3 }} />;
    return sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />;
  };

  return (
    <div className="page trades-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Riwayat Trade</h1>
          <p className="page-subtitle">{filteredTrades.length} trade ditemukan</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/add-trade')}>
          <PlusCircle size={18} />
          Tambah Trade
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="trades-page__toolbar card">
        <div className="trades-page__search-row">
          <div className="trades-page__search">
            <Search size={18} />
            <input
              className="trades-page__search-input"
              type="text"
              placeholder="Cari instrumen, catatan, strategi..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button
            className={`btn btn-secondary ${showFilters ? 'active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter size={16} />
            Filter
            {activeFilterCount > 0 && (
              <span className="trades-page__filter-count">{activeFilterCount}</span>
            )}
          </button>
          {activeFilterCount > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={clearFilters}>
              Reset
            </button>
          )}
        </div>

        {showFilters && (
          <div className="trades-page__filters animate-slide-down">
            <div className="form-row-3">
              <div className="form-group">
                <label className="form-label">Dari Tanggal</label>
                <input
                  className="form-input"
                  type="date"
                  value={filters.dateFrom}
                  onChange={e => setFilters({ ...filters, dateFrom: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Sampai Tanggal</label>
                <input
                  className="form-input"
                  type="date"
                  value={filters.dateTo}
                  onChange={e => setFilters({ ...filters, dateTo: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Instrumen</label>
                <input
                  className="form-input"
                  type="text"
                  placeholder="cth: EUR/USD"
                  value={filters.instrument}
                  onChange={e => setFilters({ ...filters, instrument: e.target.value })}
                />
              </div>
            </div>
            <div className="form-row-3" style={{ marginTop: '12px' }}>
              <div className="form-group">
                <label className="form-label">Strategi</label>
                <select
                  className="form-select"
                  value={filters.strategy}
                  onChange={e => setFilters({ ...filters, strategy: e.target.value })}
                >
                  <option value="">Semua</option>
                  {STRATEGY_TAGS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Emosi</label>
                <select
                  className="form-select"
                  value={filters.emotion}
                  onChange={e => setFilters({ ...filters, emotion: e.target.value })}
                >
                  <option value="">Semua</option>
                  {EMOTION_TAGS.map(e => <option key={e} value={e}>{e}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Hasil</label>
                <select
                  className="form-select"
                  value={filters.result}
                  onChange={e => setFilters({ ...filters, result: e.target.value })}
                >
                  <option value="">Semua</option>
                  <option value="profit">Profit</option>
                  <option value="loss">Loss</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      {filteredTrades.length > 0 ? (
        <div className="table-wrapper card" style={{ padding: 0 }}>
          <table className="table">
            <thead>
              <tr>
                <th onClick={() => handleSort('exitTime')}>
                  Tanggal <SortIcon columnKey="exitTime" />
                </th>
                <th onClick={() => handleSort('instrument')}>
                  Instrumen <SortIcon columnKey="instrument" />
                </th>
                <th>Arah</th>
                <th onClick={() => handleSort('entryPrice')}>
                  Entry <SortIcon columnKey="entryPrice" />
                </th>
                <th onClick={() => handleSort('exitPrice')}>
                  Exit <SortIcon columnKey="exitPrice" />
                </th>
                <th onClick={() => handleSort('profitLoss')}>
                  P/L <SortIcon columnKey="profitLoss" />
                </th>
                <th onClick={() => handleSort('riskRewardRatio')}>
                  RR <SortIcon columnKey="riskRewardRatio" />
                </th>
                <th>Strategi</th>
                <th>Emosi</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredTrades.map(trade => (
                <tr key={trade.id}>
                  <td>
                    {trade.exitTime
                      ? new Date(trade.exitTime).toLocaleDateString('id-ID', {
                          day: '2-digit', month: 'short', year: '2-digit',
                        })
                      : '-'}
                  </td>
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
                    <span className={`text-mono font-semibold ${trade.profitLoss >= 0 ? 'text-profit' : 'text-loss'}`}>
                      {trade.profitLoss >= 0 ? '+' : ''}{trade.profitLoss?.toFixed(2)}
                    </span>
                    <br />
                    <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                      {trade.profitLossPercent >= 0 ? '+' : ''}{trade.profitLossPercent?.toFixed(2)}%
                    </span>
                  </td>
                  <td className="text-mono">{trade.riskRewardRatio?.toFixed(2)}R</td>
                  <td>
                    {trade.strategyTag
                      ? <span className="badge badge-info">{trade.strategyTag}</span>
                      : <span className="text-muted">-</span>}
                  </td>
                  <td>
                    {trade.emotionTag
                      ? <span className="badge badge-warning">{trade.emotionTag}</span>
                      : <span className="text-muted">-</span>}
                  </td>
                  <td>
                    <div className="trades-page__actions">
                      <button
                        className="btn btn-ghost btn-icon"
                        onClick={() => setSelectedTrade(trade)}
                        title="Detail"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        className="btn btn-ghost btn-icon"
                        onClick={() => navigate(`/add-trade?edit=${trade.id}`)}
                        title="Edit"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        className="btn btn-ghost btn-icon"
                        onClick={() => setDeleteTarget(trade)}
                        title="Hapus"
                        style={{ color: 'var(--color-loss)' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card">
          <div className="empty-state">
            <TrendingUp size={48} />
            <h3>Belum Ada Trade</h3>
            <p>
              {search || activeFilterCount > 0
                ? 'Tidak ada trade yang sesuai dengan filter. Coba ubah kriteria pencarian Anda.'
                : 'Mulai catat trade pertama Anda untuk melihat riwayat di sini.'}
            </p>
            {!search && activeFilterCount === 0 && (
              <button className="btn btn-primary mt-4" onClick={() => navigate('/add-trade')}>
                <PlusCircle size={18} /> Tambah Trade
              </button>
            )}
          </div>
        </div>
      )}

      {/* Modals */}
      {selectedTrade && (
        <TradeDetailModal
          trade={selectedTrade}
          onClose={() => setSelectedTrade(null)}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Hapus Trade"
          message={`Apakah Anda yakin ingin menghapus trade ${deleteTarget.instrument} (${deleteTarget.direction === 'buy' ? 'BUY' : 'SELL'})? Aksi ini tidak dapat dibatalkan.`}
          danger
          onConfirm={() => handleDelete(deleteTarget.id)}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
