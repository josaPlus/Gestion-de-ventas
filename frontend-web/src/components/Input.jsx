export default function Input({
  label,
  type = 'text',
  placeholder = '',
  value = '',
  onChange,
  error = null,
  required = false,
  disabled = false,
  helperText = null,
  ...props
}) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-slate-200 mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`w-full px-4 py-2 bg-slate-800 border rounded-lg text-white placeholder-slate-400 focus:outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
          error
            ? 'border-red-500 focus:border-red-600 focus:ring-1 focus:ring-red-500'
            : 'border-slate-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
        }`}
        {...props}
      />
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
      {helperText && !error && <p className="text-slate-400 text-xs mt-1">{helperText}</p>}
    </div>
  );
}
