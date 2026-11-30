import { useEffect, useState, useCallback } from 'react';
import type { InvoiceDraft } from '@shared/index';
import { api } from '../api/client';
import { InvoiceCard } from '../components/InvoiceCard';

export function InvoiceHistory() {
  const [invoices, setInvoices] = useState<InvoiceDraft[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.listInvoices();
      setInvoices(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load invoices');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Invoice History</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            सभी बनाए गए invoices और उनके PDF
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="rounded-[var(--radius-md)] border border-white/10 bg-[var(--bg-card)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition hover:border-[var(--brand)]"
        >
          ↻ Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-[var(--radius-md)] border border-red-500/30 bg-red-500/10 p-4 text-sm text-[var(--error)]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-20 animate-pulse rounded-[var(--radius-md)] bg-[var(--bg-card)]"
            />
          ))}
        </div>
      ) : invoices.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-dashed border-white/10 p-10 text-center">
          <p className="text-base text-[var(--text-secondary)]">
            अभी कोई invoice नहीं है। पहला invoice बनाएं!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {invoices.map((inv) => (
            <InvoiceCard
              key={inv.id}
              invoice={inv}
              onDownload={() => window.open(api.pdfUrl(inv.id), '_blank')}
            />
          ))}
        </div>
      )}
    </div>
  );
}
