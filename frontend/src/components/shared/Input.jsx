import './Input.css';

export default function Input({ 
  label, 
  value, 
  onChange, 
  type = 'text',
  placeholder = '',
  error = null,
  ...props 
}) {
  return (
    <div className="input-group">
      {label && <label>{label}</label>}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={error ? 'input-error' : ''}
        {...props}
      />
      {error && <span className="input-error-text">{error}</span>}
    </div>
  );
}
