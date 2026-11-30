import type { InvoiceDraft } from '@shared/index';
import { StatusBadge } from './StatusBadge';
import { IconCheck, IconClose, IconDownload } from './Icons';
import { api } from '../api/client';

interface InvoicePreviewProps {
  draft: InvoiceDraft;
  onConfirm: () => void;
  onCancel: () => void;
  isSaving: boolean;
}

function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function InvoicePreview({ draft, onConfirm, onCancel, isSaving }: InvoicePreviewProps) {
  const isConfirmed = draft.status === 'CONFIRMED';

  return (
    <div className="animate-slide-in-right editorial-card p-5">
      <div className="flex items-start justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {isConfirmed ? 'Tax Invoice' : 'Invoice Draft'}
            </span>
            <StatusBadge status={draft.status} />
          </div>
          <h3 className="mt-1.5 font-editorial text-2xl text-[var(--text-primary)]">
            {draft.customer.name}
          </h3>
        </div>
        <div className="text-right">
          <div className="font-mono-nums text-xs font-medium text-[var(--text-secondary)]">
            #INV-{draft.id.slice(-8).toUpperCase()}
          </div>
          <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
            {new Date(draft.created_at).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </div>
        </div>
      </div>

      <div className="my-4 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border-hairline)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              <th className="pb-2 font-medium">Product</th>
              <th className="pb-2 text-right font-medium">Qty</th>
              <th className="pb-2 text-right font-medium">Rate</th>
              <th className="pb-2 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)]">
            {draft.line_items.map((item) => (
              <tr key={item.id}>
                <td className="py-2.5 pr-2 font-medium text-[var(--text-primary)]">
                  {item.product.name}
                </td>
                <td className="py-2.5 text-right font-mono-nums text-[var(--text-secondary)]">
                  {item.quantity}
                </td>
                <td className="py-2.5 text-right font-mono-nums text-[var(--text-secondary)]">
                  {formatCurrency(item.unit_price)}
                </td>
                <td className="py-2.5 text-right font-mono-nums font-medium text-[var(--text-primary)]">
                  {formatCurrency(item.subtotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-1.5 border-t border-[var(--border-hairline)] pt-3 text-xs">
        <div className="flex justify-between text-[var(--text-secondary)]">
          <span>Subtotal</span>
          <span className="font-mono-nums">{formatCurrency(draft.subtotal)}</span>
        </div>
        <div className="flex justify-between text-[var(--text-secondary)]">
          <span>GST ({Math.round(draft.tax_rate * 100)}%)</span>
          <span className="font-mono-nums">{formatCurrency(draft.tax_amount)}</span>
        </div>
        <div className="flex justify-between border-t border-[var(--border-hairline)] pt-2.5 text-base font-semibold">
          <span className="text-[var(--text-primary)]">Total</span>
          <span className="font-mono-nums text-lg text-[var(--text-primary)]">
            {formatCurrency(draft.total)}
          </span>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2.5">
        {isConfirmed ? (
          <a
            href={api.pdfUrl(draft.id)}
            target="_blank"
            rel="noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--ink-solid)] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[var(--ink-hover)] active:scale-[0.98]"
          >
            <IconDownload className="h-3.5 w-3.5" />
            <span>Download Tax Invoice PDF</span>
          </a>
        ) : (
          <>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isSaving}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--brand)] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[var(--brand-hover)] active:scale-[0.98] disabled:opacity-60"
            >
              <IconCheck className="h-3.5 w-3.5" />
              <span>{isSaving ? 'Finalizing...' : 'Confirm Invoice'}</span>
            </button>
            <button
              type="button"
              onClick={onCancel}
              disabled={isSaving}
              className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3.5 py-2.5 text-xs font-medium text-[var(--pastel-red-text)] transition hover:bg-[var(--pastel-red-bg)] hover:border-[var(--pastel-red-bdr)] active:scale-[0.98] disabled:opacity-60"
            >
              <IconClose className="h-3.5 w-3.5" />
              <span>Discard</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
