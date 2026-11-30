import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import { IconCheck, IconClose, IconInfo } from './Icons';

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
  exiting?: boolean;
}

interface ToastContextValue {
  toast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setItems((prev) =>
      prev.map((t) => (t.id === id ? { ...t, exiting: true } : t)),
    );
    setTimeout(() => {
      setItems((prev) => prev.filter((t) => t.id !== id));
    }, 180);
  }, []);

  const toast = useCallback(
    (message: string, variant: ToastVariant = 'info') => {
      const id = Math.random().toString(36).slice(2, 10);
      setItems((prev) => [...prev.slice(-3), { id, message, variant }]);
      setTimeout(() => dismiss(id), 3800);
    },
    [dismiss],
  );

  const variantClasses: Record<ToastVariant, string> = {
    success:
      'border-[var(--pastel-green-bdr)] bg-[var(--pastel-green-bg)] text-[var(--pastel-green-text)]',
    error:
      'border-[var(--pastel-red-bdr)] bg-[var(--pastel-red-bg)] text-[var(--pastel-red-text)]',
    warning:
      'border-[var(--pastel-sand-bdr)] bg-[var(--pastel-sand-bg)] text-[var(--pastel-sand-text)]',
    info:
      'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]',
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        {items.map((item) => (
          <div
            key={item.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 rounded-[var(--radius-md)] border px-4 py-3 text-xs font-medium shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-all duration-200 ${
              variantClasses[item.variant]
            } ${
              item.exiting
                ? 'opacity-0 translate-y-2 scale-95'
                : 'animate-fade-slide-up'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {item.variant === 'success' ? (
                <IconCheck className="h-4 w-4 shrink-0" />
              ) : (
                <IconInfo className="h-4 w-4 shrink-0" />
              )}
              <span>{item.message}</span>
            </div>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              aria-label="Dismiss notification"
              className="opacity-65 hover:opacity-100 transition"
            >
              <IconClose className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
