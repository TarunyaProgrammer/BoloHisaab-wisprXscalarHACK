import type { InvoiceDraft } from '@shared/index';
import { Dialog } from './Dialog';
import { StatusBadge } from './StatusBadge';
import { IconDownload } from './Icons';
import { api } from '../api/client';

interface InvoiceDetailDialogProps {
  invoice: InvoiceDraft | null;
  onClose: () => void;
}

function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function InvoiceDetailDialog({ invoice, onClose }: InvoiceDetailDialogProps) {
  return (
    <Dialog
      open={invoice !== null}
      onClose={onClose}
      title={invoice ? invoice.customer.name : 'Invoice Details'}
      subtitle={
        invoice
          ? `#INV-${invoice.id.slice(-8).toUpperCase()} · ${new Date(
              invoice.created_at,
            ).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}`
          : undefined
      }
      maxWidth="max-w-xl"
    >
      {invoice && (
        <div className="space-y-5">
          <div className="flex items-center justify-between rounded-[var(--radius-md)] bg-[var(--bg-subtle)] px-4 py-3 border border-[var(--border-hairline)]">
            <div className="text-xs text-[var(--text-secondary)]">
              <span className="block font-medium text-[var(--text-primary)]">
                Status
              </span>
              <span>
                {invoice.status === 'CONFIRMED'
                  ? 'Finalized GST tax invoice'
                  : 'Pending confirmation'}
              </span>
            </div>
            <StatusBadge status={invoice.status} />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  <th className="pb-2.5 font-medium">Item</th>
                  <th className="pb-2.5 text-right font-medium">Qty</th>
                  <th className="pb-2.5 text-right font-medium">Rate</th>
                  <th className="pb-2.5 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {invoice.line_items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 pr-3 font-medium text-[var(--text-primary)]">
                      {item.product.name}
                    </td>
                    <td className="py-3 text-right font-mono-nums text-[var(--text-secondary)]">
                      {item.quantity}
                    </td>
                    <td className="py-3 text-right font-mono-nums text-[var(--text-secondary)]">
                      {formatCurrency(item.unit_price)}
                    </td>
                    <td className="py-3 text-right font-mono-nums font-medium text-[var(--text-primary)]">
                      {formatCurrency(item.subtotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-2 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-base)] p-4 text-sm">
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Subtotal</span>
              <span className="font-mono-nums">{formatCurrency(invoice.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>GST ({Math.round(invoice.tax_rate * 100)}%)</span>
              <span className="font-mono-nums">{formatCurrency(invoice.tax_amount)}</span>
            </div>
            <div className="flex justify-between border-t border-[var(--border-hairline)] pt-2.5 text-base font-semibold text-[var(--text-primary)]">
              <span>Total Amount</span>
              <span className="font-mono-nums text-lg">
                {formatCurrency(invoice.total)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-card)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] active:scale-[0.98]"
            >
              Close
            </button>
            {invoice.status === 'CONFIRMED' && (
              <a
                href={api.pdfUrl(invoice.id)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--ink-solid)] px-4 py-2 text-xs font-medium text-white transition hover:bg-[var(--ink-hover)] active:scale-[0.98]"
              >
                <IconDownload className="h-3.5 w-3.5" />
                <span>Download PDF</span>
              </a>
            )}
          </div>
        </div>
      )}
    </Dialog>
  );
}
