import { useEffect, useState, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import type { InvoiceDraft } from '@shared/index';
import { api } from '../api/client';
import { InvoiceCard } from '../components/InvoiceCard';
import { InvoiceDetailDialog } from '../components/InvoiceDetailDialog';
import { IconMic, IconRefresh, IconSearch } from '../components/Icons';

export function InvoiceHistory() {
  const [invoices, setInvoices] = useState<InvoiceDraft[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceDraft | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.listInvoices();
      setInvoices(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load invoices');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return invoices;
    return invoices.filter(
      (inv) =>
        inv.customer.name.toLowerCase().includes(q) ||
        inv.id.toLowerCase().includes(q),
    );
  }, [invoices, search]);

  return (
    <div className="p-5 md:p-8 max-w-5xl mx-auto space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-[var(--text-muted)]">
            Workspace <span className="mx-1.5">/</span> Ledger
          </div>
          <h1 className="font-editorial text-3xl text-[var(--text-primary)] mt-1">
            Invoice History
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative">
            <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer or ID..."
              aria-label="Search invoice history"
              className="w-48 sm:w-60 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-card)] pl-8 pr-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand)] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] active:scale-[0.98]"
          >
            <IconRefresh className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
            <span>Refresh</span>
          </button>
        </div>
      </header>

      {error && (
        <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--pastel-red-bdr)] bg-[var(--pastel-red-bg)] px-4 py-3 text-xs text-[var(--pastel-red-text)]">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void load()}
            className="font-semibold underline underline-offset-2"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-2.5">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-[72px] rounded-[var(--radius-lg)] animate-shimmer border border-[var(--border-hairline)]"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="editorial-card flex flex-col items-center justify-center p-12 text-center">
          <img
            src="/images/empty-ledger.png"
            alt="No invoices"
            className="h-24 w-24 object-contain mb-3"
          />
          <p className="text-sm font-medium text-[var(--text-primary)]">
            {invoices.length === 0
              ? 'No invoices in your ledger yet'
              : 'No invoices match your search'}
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {invoices.length === 0
              ? 'Create your first invoice using Hindi or Hinglish voice input.'
              : 'Try searching with a different customer name or invoice ID.'}
          </p>
          {invoices.length === 0 && (
            <Link
              to="/invoice"
              className="mt-4 inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--brand)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--brand-hover)]"
            >
              <IconMic className="h-3.5 w-3.5" />
              <span>Create First Invoice</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((inv, idx) => (
            <InvoiceCard
              key={inv.id}
              invoice={inv}
              index={idx}
              onInspect={() => setSelectedInvoice(inv)}
              onDownload={() => window.open(api.pdfUrl(inv.id), '_blank')}
            />
          ))}
        </div>
      )}

      <InvoiceDetailDialog
        invoice={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
      />
    </div>
  );
}
