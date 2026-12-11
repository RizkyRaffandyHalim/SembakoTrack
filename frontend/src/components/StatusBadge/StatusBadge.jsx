import './StatusBadge.css';

export default function StatusBadge({ label, variant = '', className = '' }) {
  const normalizedVariant = (variant || label || '')
    .toLowerCase()
    .replace(/\s+/g, '-');

  return (
    <span className={`st-badge st-badge--${normalizedVariant} ${className}`.trim()}>
      <span className="st-badge-dot" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}