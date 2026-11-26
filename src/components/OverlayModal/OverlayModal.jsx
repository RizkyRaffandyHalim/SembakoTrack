import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import './OverlayModal.css';

export default function OverlayModal({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  iconTone = 'green',
  hideHeader = false,
  maxWidth = 560,
  children,
}) {
  if (!isOpen) return null;

  return createPortal(
    <div
      className="st-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Overlay'}
      onClick={onClose}
    >
      <div
        className="st-overlay-panel"
        style={{ maxWidth: `${maxWidth}px` }}
        onClick={(e) => e.stopPropagation()}
      >
        {!hideHeader && (
          <div className="st-overlay-header">
            <div className="st-overlay-header-left">
              {icon && (
                <span
                  className={`st-overlay-icon st-overlay-icon--${iconTone}`}
                  aria-hidden="true"
                >
                  {icon}
                </span>
              )}
              <div className="st-overlay-titles">
                {title && <h2 className="st-overlay-title">{title}</h2>}
                {subtitle && <p className="st-overlay-subtitle">{subtitle}</p>}
              </div>
            </div>

            {onClose && (
              <button
                type="button"
                className="st-overlay-close-icon"
                onClick={onClose}
                aria-label="Tutup modal"
              >
                <X size={16} />
              </button>
            )}
          </div>
        )}

        <div className={`st-overlay-body ${hideHeader ? 'is-compact' : ''}`}>
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}