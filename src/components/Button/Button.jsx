import './Button.css';

export default function Button({ children, type = 'button', onClick, className = '' }) {
  return (
    <button type={type} onClick={onClick} className={`st-btn ${className}`.trim()}>
      {children}
    </button>
  );
}