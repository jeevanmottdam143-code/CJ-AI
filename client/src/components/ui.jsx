export const Spinner = ({ className = '' }) => (
  <span className={`inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} aria-label="Loading" />
);

export const PageHeader = ({ title, subtitle, children }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 className="text-2xl font-extrabold">{title}</h1>
      {subtitle && <p className="muted mt-1">{subtitle}</p>}
    </div>
    {children}
  </div>
);

export const Tabs = ({ tabs, value, onChange }) => (
  <div className="mb-5 flex flex-wrap gap-1 rounded-xl bg-slate-200/70 p-1 dark:bg-ink-800">
    {tabs.map((t) => (
      <button
        key={t}
        onClick={() => onChange(t)}
        className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
          value === t ? 'bg-white text-teal-700 shadow-sm dark:bg-ink-700 dark:text-teal-300' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100'
        }`}
      >
        {t}
      </button>
    ))}
  </div>
);

export const Empty = ({ text }) => <p className="muted py-6 text-center">{text}</p>;

export const Field = ({ label, children, className = '' }) => (
  <label className={`block ${className}`}>
    <span className="label">{label}</span>
    {children}
  </label>
);

export const FullSpinner = () => (
  <div className="flex h-screen items-center justify-center text-teal-500"><Spinner className="h-8 w-8" /></div>
);
