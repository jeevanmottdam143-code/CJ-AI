import { createContext, useCallback, useContext, useState } from 'react';

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

const COLORS = { error: 'bg-rose-600', success: 'bg-teal-600', info: 'bg-slate-800' };

export function ToastProvider({ children }) {
  const [list, setList] = useState([]);

  const toast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setList((p) => [...p.slice(-3), { id, message, type }]);
    setTimeout(() => setList((p) => p.filter((t) => t.id !== id)), 4000);
  }, []);

  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2" role="status" aria-live="polite">
        {list.map((t) => (
          <div key={t.id} className={`animate-fade rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg ${COLORS[t.type] || COLORS.info}`}>
            {t.message}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
