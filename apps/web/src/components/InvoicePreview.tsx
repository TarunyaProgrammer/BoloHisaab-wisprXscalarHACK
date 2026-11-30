import type { InvoiceDraft } from '@shared/index';
import { StatusBadge } from './StatusBadge';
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
    <div className="animate-slide-in-right rounded-[var(--radius-lg)] bg-[var(--bg-card)] border border-white/10 p-5 shadow-xl">
      <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">
              {isConfirmed ? 'TAX INVOICE' : 'INVOICE DRAFT'}
            </span>
            <StatusBadge status={draft.status} />
          </div>
          <h3 className="mt-1.5 text-lg font-bold text-[var(--text-primary)]">
            {draft.customer.name}
          </h3>
        </div>
        <div className="text-right">
          <div className="font-mono-nums text-xs text-[var(--text-secondary)]">
            #INV-{draft.id.slice(-8).toUpperCase()}
          </div>
          <div className="mt-0.5 text-xs text-[var(--text-muted)]">
            {new Date(draft.created_at).toLocaleDateString('en-IN')}
          </div>
        </div>
      </div>

      <div className="my-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-xs uppercase text-[var(--text-muted)]">
              <th className="pb-2 font-medium">Product</th>
              <th className="pb-2 text-right font-medium">Qty</th>
              <th className="pb-2 text-right font-medium">Rate</th>
              <th className="pb-2 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {draft.line_items.map((item) => (
              <tr key={item.id}>
                <td className="py-2.5 pr-2 text-[var(--text-primary)]">{item.product.name}</td>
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

      <div className="space-y-2 border-t border-white/10 pt-3 text-sm">
        <div className="flex justify-between text-[var(--text-secondary)]">
          <span>Subtotal</span>
          <span className="font-mono-nums">{formatCurrency(draft.subtotal)}</span>
        </div>
        <div className="flex justify-between text-[var(--text-secondary)]">
          <span>GST ({Math.round(draft.tax_rate * 100)}%)</span>
          <span className="font-mono-nums">{formatCurrency(draft.tax_amount)}</span>
        </div>
        <div className="flex justify-between border-t border-white/10 pt-2 text-lg font-bold">
          <span className="text-[var(--text-primary)]">Total</span>
          <span className="font-mono-nums text-[var(--brand)]">{formatCurrency(draft.total)}</span>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        {isConfirmed ? (
          <a
            href={api.pdfUrl(draft.id)}
            target="_blank"
            rel="noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--success)] px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:brightness-110"
          >
            <span>PDF Download करें</span>
          </a>
        ) : (
          <>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isSaving}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-[var(--brand-glow)] disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[var(--brand)]"
            >
              {isSaving ? 'Saving...' : '✓ Invoice Confirm करें'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              disabled={isSaving}
              className="rounded-[var(--radius-md)] border border-red-500/30 px-4 py-2.5 text-sm font-medium text-[var(--error)] transition hover:bg-red-500/10 disabled:opacity-60"
            >
              ✗ Cancel
            </button>
          </>
        )}
      </div>
    </div>
  );
}
