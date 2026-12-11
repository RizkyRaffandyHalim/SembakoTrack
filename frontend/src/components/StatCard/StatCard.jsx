import './StatCard.css';

export default function StatCard({ title, value, deltaText, icon, className = '' }) {
  return (
    <div className={`st-stat-card ${className}`.trim()}>
      <div>{icon}</div>
      <div>{title}</div>
      <div>{value}</div>
      {deltaText && <div>{deltaText}</div>}
    </div>
  );
}