import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Save,
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Upload,
  X,
  Calculator,
} from 'lucide-react';
import {
  addTrade,
  updateTrade,
  getTradeById,
  STRATEGY_TAGS,
  EMOTION_TAGS,
  INSTRUMENTS,
} from '../utils/storage';
import { calculatePL, calculateRR } from '../utils/calculations';
import './AddTradePage.css';

const defaultForm = {
  instrument: '',
  direction: 'buy',
  entryPrice: '',
  exitPrice: '',
  positionSize: '',
  stopLoss: '',
  takeProfit: '',
  entryTime: '',
  exitTime: '',
  strategyTag: '',
  emotionTag: '',
  notes: '',
  screenshotUrl: '',
};

export default function AddTradePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');

  const [form, setForm] = useState(defaultForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [customInstrument, setCustomInstrument] = useState(false);

  useEffect(() => {
    if (editId) {
      const trade = getTradeById(editId);
      if (trade) {
        setForm({
          instrument: trade.instrument || '',
          direction: trade.direction || 'buy',
          entryPrice: trade.entryPrice?.toString() || '',
          exitPrice: trade.exitPrice?.toString() || '',
          positionSize: trade.positionSize?.toString() || '',
          stopLoss: trade.stopLoss?.toString() || '',
          takeProfit: trade.takeProfit?.toString() || '',
          entryTime: trade.entryTime ? trade.entryTime.slice(0, 16) : '',
          exitTime: trade.exitTime ? trade.exitTime.slice(0, 16) : '',
          strategyTag: trade.strategyTag || '',
          emotionTag: trade.emotionTag || '',
          notes: trade.notes || '',
          screenshotUrl: trade.screenshotUrl || '',
        });
        if (!INSTRUMENTS.includes(trade.instrument)) {
          setCustomInstrument(true);
        }
      }
    }
  }, [editId]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
    setSuccess('');
  };

  const handleScreenshot = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError('Ukuran file maksimal 2MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm({ ...form, screenshotUrl: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const removeScreenshot = () => {
    setForm({ ...form, screenshotUrl: '' });
  };

  // Live P/L and RR calculations
  const liveCalc = useMemo(() => {
    const pl = calculatePL(
      parseFloat(form.entryPrice),
      parseFloat(form.exitPrice),
      parseFloat(form.positionSize),
      form.direction
    );
    const rr = calculateRR(
      parseFloat(form.entryPrice),
      parseFloat(form.exitPrice),
      parseFloat(form.stopLoss),
      form.direction
    );
    return { pl, rr };
  }, [form.entryPrice, form.exitPrice, form.positionSize, form.stopLoss, form.direction]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!form.instrument) {
      setError('Instrumen wajib diisi.');
      return;
    }
    if (!form.entryPrice || !form.exitPrice) {
      setError('Harga entry dan exit wajib diisi.');
      return;
    }
    if (!form.positionSize) {
      setError('Ukuran posisi wajib diisi.');
      return;
    }

    try {
      if (editId) {
        updateTrade(editId, form);
        setSuccess('Trade berhasil diperbarui!');
      } else {
        addTrade(form);
        setSuccess('Trade berhasil ditambahkan!');
        setForm(defaultForm);
      }
      setTimeout(() => navigate('/trades'), 1000);
    } catch (err) {
      setError('Gagal menyimpan trade. Silakan coba lagi.');
    }
  };

  return (
    <div className="page add-trade">
      {/* Header */}
      <div className="page-header">
        <div>
          <button className="btn btn-ghost mb-2" onClick={() => navigate(-1)}>
            <ArrowLeft size={18} /> Kembali
          </button>
          <h1 className="page-title">{editId ? 'Edit Trade' : 'Tambah Trade Baru'}</h1>
          <p className="page-subtitle">
            {editId
              ? 'Perbarui detail transaksi trading Anda.'
              : 'Catat transaksi trading Anda dengan detail lengkap.'}
          </p>
        </div>
      </div>

      <div className="add-trade__layout">
        {/* Form */}
        <form className="add-trade__form card" onSubmit={handleSubmit}>
          {/* Instrument & Direction */}
          <div className="add-trade__section">
            <h3 className="add-trade__section-title">📊 Instrumen & Arah</h3>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Instrumen / Pair</label>
                {customInstrument ? (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      className="form-input"
                      type="text"
                      name="instrument"
                      placeholder="cth: BTC/USDT"
                      value={form.instrument}
                      onChange={handleChange}
                      style={{ flex: 1 }}
                    />
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => { setCustomInstrument(false); setForm({ ...form, instrument: '' }); }}
                    >
                      List
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <select
                      className="form-select"
                      name="instrument"
                      value={form.instrument}
                      onChange={handleChange}
                      style={{ flex: 1 }}
                    >
                      <option value="">Pilih instrumen...</option>
                      {INSTRUMENTS.map(i => (
                        <option key={i} value={i}>{i}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setCustomInstrument(true)}
                      title="Input manual"
                    >
                      Custom
                    </button>
                  </div>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">Arah</label>
                <div className="add-trade__direction-btns">
                  <button
                    type="button"
                    className={`add-trade__dir-btn add-trade__dir-btn--buy ${form.direction === 'buy' ? 'active' : ''}`}
                    onClick={() => setForm({ ...form, direction: 'buy' })}
                  >
                    <TrendingUp size={16} /> BUY (Long)
                  </button>
                  <button
                    type="button"
                    className={`add-trade__dir-btn add-trade__dir-btn--sell ${form.direction === 'sell' ? 'active' : ''}`}
                    onClick={() => setForm({ ...form, direction: 'sell' })}
                  >
                    <TrendingDown size={16} /> SELL (Short)
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Prices */}
          <div className="add-trade__section">
            <h3 className="add-trade__section-title">💰 Harga & Volume</h3>
            <div className="form-row-3">
              <div className="form-group">
                <label className="form-label">Harga Entry</label>
                <input
                  className="form-input"
                  type="number"
                  step="any"
                  name="entryPrice"
                  placeholder="0.00"
                  value={form.entryPrice}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Harga Exit</label>
                <input
                  className="form-input"
                  type="number"
                  step="any"
                  name="exitPrice"
                  placeholder="0.00"
                  value={form.exitPrice}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Ukuran Posisi (Lot)</label>
                <input
                  className="form-input"
                  type="number"
                  step="any"
                  name="positionSize"
                  placeholder="0.01"
                  value={form.positionSize}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className="form-row" style={{ marginTop: '16px' }}>
              <div className="form-group">
                <label className="form-label">Stop Loss</label>
                <input
                  className="form-input"
                  type="number"
                  step="any"
                  name="stopLoss"
                  placeholder="Opsional"
                  value={form.stopLoss}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Take Profit</label>
                <input
                  className="form-input"
                  type="number"
                  step="any"
                  name="takeProfit"
                  placeholder="Opsional"
                  value={form.takeProfit}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* Timing */}
          <div className="add-trade__section">
            <h3 className="add-trade__section-title">🕐 Waktu</h3>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Waktu Entry</label>
                <input
                  className="form-input"
                  type="datetime-local"
                  name="entryTime"
                  value={form.entryTime}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Waktu Exit</label>
                <input
                  className="form-input"
                  type="datetime-local"
                  name="exitTime"
                  value={form.exitTime}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="add-trade__section">
            <h3 className="add-trade__section-title">🏷️ Tags</h3>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Strategi</label>
                <select
                  className="form-select"
                  name="strategyTag"
                  value={form.strategyTag}
                  onChange={handleChange}
                >
                  <option value="">Pilih strategi...</option>
                  {STRATEGY_TAGS.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Emosi saat Entry</label>
                <select
                  className="form-select"
                  name="emotionTag"
                  value={form.emotionTag}
                  onChange={handleChange}
                >
                  <option value="">Pilih emosi...</option>
                  {EMOTION_TAGS.map(e => (
                    <option key={e} value={e}>{e}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="add-trade__section">
            <h3 className="add-trade__section-title">📝 Catatan</h3>
            <div className="form-group">
              <label className="form-label">Catatan Trade</label>
              <textarea
                className="form-textarea"
                name="notes"
                placeholder="Alasan entry, alasan exit, pelajaran yang didapat..."
                value={form.notes}
                onChange={handleChange}
                rows={4}
              />
            </div>
          </div>

          {/* Screenshot */}
          <div className="add-trade__section">
            <h3 className="add-trade__section-title">📸 Screenshot Chart</h3>
            {form.screenshotUrl ? (
              <div className="add-trade__screenshot-preview">
                <img src={form.screenshotUrl} alt="Chart screenshot" />
                <button
                  type="button"
                  className="add-trade__screenshot-remove"
                  onClick={removeScreenshot}
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <label className="add-trade__upload-area">
                <Upload size={32} />
                <span>Klik untuk upload screenshot chart</span>
                <span className="text-muted" style={{ fontSize: '0.8rem' }}>Maks 2MB, format JPG/PNG</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleScreenshot}
                  style={{ display: 'none' }}
                />
              </label>
            )}
          </div>

          {/* Messages */}
          {error && <div className="login-card__error animate-slide-down">{error}</div>}
          {success && (
            <div className="add-trade__success animate-slide-down">{success}</div>
          )}

          {/* Submit */}
          <button className="btn btn-primary btn-lg w-full" type="submit">
            <Save size={18} />
            {editId ? 'Simpan Perubahan' : 'Simpan Trade'}
          </button>
        </form>

        {/* Live Preview */}
        <div className="add-trade__preview">
          <div className="card add-trade__preview-card">
            <h3 className="card-title" style={{ marginBottom: '16px' }}>
              <Calculator size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Kalkulasi Otomatis
            </h3>

            <div className="add-trade__preview-item">
              <span className="add-trade__preview-label">Profit / Loss</span>
              <span className={`add-trade__preview-value text-mono ${
                liveCalc.pl.nominal >= 0 ? 'text-profit' : 'text-loss'
              }`}>
                {liveCalc.pl.nominal >= 0 ? '+' : ''}{liveCalc.pl.nominal.toFixed(2)}
              </span>
              <span className={`add-trade__preview-sub ${
                liveCalc.pl.percentage >= 0 ? 'text-profit' : 'text-loss'
              }`}>
                ({liveCalc.pl.percentage >= 0 ? '+' : ''}{liveCalc.pl.percentage.toFixed(2)}%)
              </span>
            </div>

            <div className="add-trade__preview-item">
              <span className="add-trade__preview-label">Risk / Reward Ratio</span>
              <span className="add-trade__preview-value text-mono" style={{ color: 'var(--accent-secondary)' }}>
                {liveCalc.rr.toFixed(2)}R
              </span>
            </div>

            {form.instrument && (
              <div className="add-trade__preview-item">
                <span className="add-trade__preview-label">Instrumen</span>
                <span className="add-trade__preview-value">{form.instrument}</span>
              </div>
            )}

            {form.direction && (
              <div className="add-trade__preview-item">
                <span className="add-trade__preview-label">Arah</span>
                <span className={`badge ${form.direction === 'buy' ? 'badge-buy' : 'badge-sell'}`}>
                  {form.direction === 'buy' ? '↑ BUY' : '↓ SELL'}
                </span>
              </div>
            )}

            {form.strategyTag && (
              <div className="add-trade__preview-item">
                <span className="add-trade__preview-label">Strategi</span>
                <span className="badge badge-info">{form.strategyTag}</span>
              </div>
            )}

            {form.emotionTag && (
              <div className="add-trade__preview-item">
                <span className="add-trade__preview-label">Emosi</span>
                <span className="badge badge-warning">{form.emotionTag}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
