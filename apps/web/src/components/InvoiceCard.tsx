import type { InvoiceDraft } from '@shared/index';
import { StatusBadge } from './StatusBadge';

interface InvoiceCardProps {
  invoice: InvoiceDraft;
  onDownload: () => void;
}

export function InvoiceCard({ invoice, onDownload }: InvoiceCardProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-md)] bg-[var(--bg-card)] border border-white/10 p-4 transition hover:border-white/20">
      <div className="min-w-[180px]">
        <div className="flex items-center gap-2">
          <h4 className="font-semibold text-[var(--text-primary)]">{invoice.customer.name}</h4>
          <StatusBadge status={invoice.status} />
        </div>
        <div className="mt-1 flex items-center gap-3 text-xs text-[var(--text-secondary)]">
          <span className="font-mono-nums">#INV-{invoice.id.slice(-8).toUpperCase()}</span>
          <span>•</span>
          <span>{new Date(invoice.created_at).toLocaleDateString('en-IN')}</span>
          <span>•</span>
          <span>{invoice.line_items.length} item(s)</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-right">
          <div className="font-mono-nums text-lg font-bold text-[var(--brand)]">
            ₹{invoice.total.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">incl. 18% GST</div>
        </div>
        {invoice.status === 'CONFIRMED' && (
          <button
            type="button"
            onClick={onDownload}
            className="rounded-[var(--radius-sm)] bg-[var(--bg-input)] border border-white/10 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--brand)] hover:text-[var(--brand)]"
          >
            PDF ↓
          </button>
        )}
      </div>
    </div>
  );
}
