export default function Card({
  children,
  className = '',
  title,
  subtitle,
  noPadding = false
}) {
  return (
    <div className={`bg-slate-800 border border-slate-700 rounded-lg shadow-lg ${className}`}>
      {(title || subtitle) && (
        <div className="px-6 py-4 border-b border-slate-700">
          {title && <h3 className="text-lg font-semibold text-white">{title}</h3>}
          {subtitle && <p className="text-sm text-slate-400 mt-1">{subtitle}</p>}
        </div>
      )}
      <div className={noPadding ? '' : 'p-6'}>
        {children}
      </div>
    </div>
  );
}
