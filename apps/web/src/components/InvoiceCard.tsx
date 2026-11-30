import type { InvoiceDraft } from '@shared/index';
import { PaymentStatusBadge, StatusBadge } from './StatusBadge';
import { IconDownload } from './Icons';

interface InvoiceCardProps {
  invoice: InvoiceDraft;
  onDownload: () => void;
  onInspect?: () => void;
  index?: number;
}

export function InvoiceCard({
  invoice,
  onDownload,
  onInspect,
  index = 0,
}: InvoiceCardProps) {
  return (
    <div
      style={{ animationDelay: `${Math.min(index * 40, 280)}ms` }}
      onClick={onInspect}
      role={onInspect ? 'button' : undefined}
      tabIndex={onInspect ? 0 : undefined}
      onKeyDown={
        onInspect
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onInspect();
              }
            }
          : undefined
      }
      className={`animate-fade-slide-up editorial-card editorial-card-interactive flex flex-wrap items-center justify-between gap-4 px-4 py-3.5 ${
        onInspect ? 'cursor-pointer' : ''
      }`}
    >
      <div className="min-w-[200px]">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="text-sm font-semibold text-[var(--text-primary)]">
            {invoice.customer.name}
          </h4>
          {invoice.status === 'CONFIRMED' ? (
            <PaymentStatusBadge status={invoice.payment_status} />
          ) : (
            <StatusBadge status={invoice.status} />
          )}
        </div>
        <div className="mt-1 flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
          <span className="font-mono-nums text-[var(--text-muted)]">
            #INV-{invoice.id.slice(-8).toUpperCase()}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {new Date(invoice.created_at).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
            })}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {invoice.line_items.length}{' '}
            {invoice.line_items.length === 1 ? 'item' : 'items'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-right">
          <div className="font-mono-nums text-base font-semibold text-[var(--text-primary)]">
            ₹{invoice.total.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">
            {invoice.status === 'CONFIRMED' && invoice.balance_due > 0
              ? `Due ₹${invoice.balance_due.toLocaleString('en-IN')}`
              : 'incl. 18% GST'}
          </div>
        </div>
        {invoice.status === 'CONFIRMED' && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDownload();
            }}
            className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] active:scale-[0.98]"
          >
            <IconDownload className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
            <span>PDF</span>
          </button>
        )}
      </div>
    </div>
  );
}
