import './Input.css';

export default function Input({
  id,
  label,
  value,
  onChange,
  placeholder = '',
  type = 'text',
  leftIcon = null,
  rightElement = null,
  focused = false,
  className = '',
  required = false,
}) {
  return (
    <div className={`st-input-group ${className}`.trim()}>
      {label && (
        <label htmlFor={id} className="st-input-label">
          {label}
        </label>
      )}
      <div className={`st-input-box ${focused ? 'is-focused' : ''}`.trim()}>
        {leftIcon && <span className="st-input-left-icon">{leftIcon}</span>}
        <input
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className="st-input-field"
        />
        {rightElement && <span className="st-input-right-element">{rightElement}</span>}
      </div>
    </div>
  );
}