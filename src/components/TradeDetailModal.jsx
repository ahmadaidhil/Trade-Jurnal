import { X, Calendar, TrendingUp, TrendingDown, Tag, Brain, FileText, Image } from 'lucide-react';
import './TradeDetailModal.css';

export default function TradeDetailModal({ trade, onClose }) {
  if (!trade) return null;

  const isProfit = trade.profitLoss > 0;
  const isLoss = trade.profitLoss < 0;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg trade-detail-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 className="modal-title">{trade.instrument}</h2>
            <div className="trade-detail__meta">
              <span className={`badge ${trade.direction === 'buy' ? 'badge-buy' : 'badge-sell'}`}>
                {trade.direction === 'buy' ? '↑ BUY' : '↓ SELL'}
              </span>
              {trade.strategyTag && (
                <span className="badge badge-info">{trade.strategyTag}</span>
              )}
              {trade.emotionTag && (
                <span className="badge badge-warning">{trade.emotionTag}</span>
              )}
            </div>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {/* P/L Banner */}
          <div className={`trade-detail__pl-banner ${isProfit ? 'profit' : isLoss ? 'loss' : 'neutral'}`}>
            <div className="trade-detail__pl-icon">
              {isProfit ? <TrendingUp size={28} /> : <TrendingDown size={28} />}
            </div>
            <div>
              <div className="trade-detail__pl-label">Profit / Loss</div>
              <div className="trade-detail__pl-value">
                {isProfit ? '+' : ''}{trade.profitLoss?.toFixed(2)}
                <span className="trade-detail__pl-percent">
                  ({isProfit ? '+' : ''}{trade.profitLossPercent?.toFixed(2)}%)
                </span>
              </div>
            </div>
            <div className="trade-detail__rr">
              <div className="trade-detail__pl-label">Risk/Reward</div>
              <div className="trade-detail__rr-value">{trade.riskRewardRatio?.toFixed(2)}R</div>
            </div>
          </div>

          {/* Price Details */}
          <div className="trade-detail__section">
            <h3 className="trade-detail__section-title">
              <TrendingUp size={16} /> Detail Harga
            </h3>
            <div className="trade-detail__grid">
              <div className="trade-detail__item">
                <span className="trade-detail__item-label">Harga Entry</span>
                <span className="trade-detail__item-value text-mono">{trade.entryPrice}</span>
              </div>
              <div className="trade-detail__item">
                <span className="trade-detail__item-label">Harga Exit</span>
                <span className="trade-detail__item-value text-mono">{trade.exitPrice}</span>
              </div>
              <div className="trade-detail__item">
                <span className="trade-detail__item-label">Ukuran Posisi</span>
                <span className="trade-detail__item-value text-mono">{trade.positionSize}</span>
              </div>
              <div className="trade-detail__item">
                <span className="trade-detail__item-label">Stop Loss</span>
                <span className="trade-detail__item-value text-mono text-loss">
                  {trade.stopLoss || '-'}
                </span>
              </div>
              <div className="trade-detail__item">
                <span className="trade-detail__item-label">Take Profit</span>
                <span className="trade-detail__item-value text-mono text-profit">
                  {trade.takeProfit || '-'}
                </span>
              </div>
            </div>
          </div>

          {/* Timing */}
          <div className="trade-detail__section">
            <h3 className="trade-detail__section-title">
              <Calendar size={16} /> Waktu
            </h3>
            <div className="trade-detail__grid">
              <div className="trade-detail__item">
                <span className="trade-detail__item-label">Entry Time</span>
                <span className="trade-detail__item-value">
                  {trade.entryTime ? new Date(trade.entryTime).toLocaleString('id-ID') : '-'}
                </span>
              </div>
              <div className="trade-detail__item">
                <span className="trade-detail__item-label">Exit Time</span>
                <span className="trade-detail__item-value">
                  {trade.exitTime ? new Date(trade.exitTime).toLocaleString('id-ID') : '-'}
                </span>
              </div>
            </div>
          </div>

          {/* Tags */}
          {(trade.strategyTag || trade.emotionTag) && (
            <div className="trade-detail__section">
              <h3 className="trade-detail__section-title">
                <Tag size={16} /> Tags
              </h3>
              <div className="trade-detail__tags">
                {trade.strategyTag && (
                  <div className="trade-detail__tag-item">
                    <Brain size={14} />
                    <span>Strategi: <strong>{trade.strategyTag}</strong></span>
                  </div>
                )}
                {trade.emotionTag && (
                  <div className="trade-detail__tag-item">
                    <Brain size={14} />
                    <span>Emosi: <strong>{trade.emotionTag}</strong></span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Notes */}
          {trade.notes && (
            <div className="trade-detail__section">
              <h3 className="trade-detail__section-title">
                <FileText size={16} /> Catatan
              </h3>
              <div className="trade-detail__notes">{trade.notes}</div>
            </div>
          )}

          {/* Screenshot */}
          {trade.screenshotUrl && (
            <div className="trade-detail__section">
              <h3 className="trade-detail__section-title">
                <Image size={16} /> Screenshot Chart
              </h3>
              <div className="trade-detail__screenshot">
                <img src={trade.screenshotUrl} alt="Chart screenshot" />
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Tutup</button>
        </div>
      </div>
    </div>
  );
}
