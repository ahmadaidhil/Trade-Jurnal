import './StatCard.css';

export default function StatCard({ icon: Icon, label, value, sub, trend, className = '' }) {
  const trendClass = trend === 'up' ? 'text-profit' : trend === 'down' ? 'text-loss' : '';

  return (
    <div className={`stat-card animate-scale-in ${className}`}>
      <div className="stat-card__header">
        <div className="stat-card__icon">
          {Icon && <Icon size={20} />}
        </div>
        <span className="stat-card__label">{label}</span>
      </div>
      <div className={`stat-card__value ${trendClass}`}>{value}</div>
      {sub && <div className="stat-card__sub">{sub}</div>}
      <div className="stat-card__glow" />
    </div>
  );
}
