import { useEffect, useState } from 'react';
import type { InvoiceDraft, PaymentMethod } from '@shared/index';
import { Dialog } from './Dialog';
import { PaymentStatusBadge, StatusBadge } from './StatusBadge';
import { IconCheck, IconDownload, IconWallet } from './Icons';
import { api } from '../api/client';
import { useToast } from './Toast';

interface InvoiceDetailDialogProps {
  invoice: InvoiceDraft | null;
  onClose: () => void;
  onUpdated?: (updated: InvoiceDraft) => void;
}

function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function InvoiceDetailDialog({
  invoice,
  onClose,
  onUpdated,
}: InvoiceDetailDialogProps) {
  const { toast } = useToast();
  const [paying, setPaying] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [showPayForm, setShowPayForm] = useState(false);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('UPI');
  const [payRef, setPayRef] = useState('');

  useEffect(() => {
    if (invoice) {
      setPayAmount(invoice.balance_due > 0 ? String(invoice.balance_due) : '');
      setShowPayForm(false);
      setPayRef('');
    }
  }, [invoice]);

  const handleConfirmDraft = async () => {
    if (!invoice) return;
    setConfirming(true);
    try {
      const updated = await api.confirmInvoice(invoice.id);
      toast('Invoice confirmed and added to your records.', 'success');
      onUpdated?.(updated);
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Unable to confirm invoice.',
        'error',
      );
    } finally {
      setConfirming(false);
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoice) return;
    const amt = Number(payAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      toast('Enter a valid payment amount greater than zero.', 'warning');
      return;
    }
    setPaying(true);
    try {
      await api.recordPayment({
        invoice_id: invoice.id,
        amount: amt,
        method: payMethod,
        reference: payRef.trim() || undefined,
      });
      const refreshedList = await api.listInvoices();
      const updated = refreshedList.find((i) => i.id === invoice.id);
      toast('Payment recorded successfully.', 'success');
      setShowPayForm(false);
      if (updated) onUpdated?.(updated);
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Failed to record payment.',
        'error',
      );
    } finally {
      setPaying(false);
    }
  };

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
            })}${invoice.customer.phone ? ` · ${invoice.customer.phone}` : ''}`
          : undefined
      }
      maxWidth="max-w-xl"
    >
      {invoice && (
        <div className="space-y-5">
          {/* Status + Payment Summary */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] bg-[var(--bg-subtle)] px-4 py-3 border border-[var(--border-hairline)]">
            <div className="flex items-center gap-2">
              <StatusBadge status={invoice.status} />
              {invoice.status === 'CONFIRMED' && (
                <PaymentStatusBadge status={invoice.payment_status} />
              )}
            </div>
            {invoice.status === 'CONFIRMED' && (
              <div className="text-right text-xs">
                <span className="text-[var(--text-secondary)]">Paid: </span>
                <span className="font-mono-nums font-semibold text-[var(--pastel-green-text)]">
                  {formatCurrency(invoice.amount_paid)}
                </span>
                <span className="mx-2 text-[var(--text-muted)]">·</span>
                <span className="text-[var(--text-secondary)]">Due: </span>
                <span className="font-mono-nums font-semibold text-[var(--text-primary)]">
                  {formatCurrency(invoice.balance_due)}
                </span>
              </div>
            )}
          </div>

          {/* Line Items */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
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
                    <td className="py-2.5 pr-3 font-medium text-[var(--text-primary)]">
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

          {/* Totals */}
          <div className="space-y-2 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-base)] p-4 text-xs">
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Subtotal</span>
              <span className="font-mono-nums">{formatCurrency(invoice.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>GST ({Math.round(invoice.tax_rate * 100)}%)</span>
              <span className="font-mono-nums">{formatCurrency(invoice.tax_amount)}</span>
            </div>
            <div className="flex justify-between border-t border-[var(--border-hairline)] pt-2.5 text-sm font-semibold text-[var(--text-primary)]">
              <span>Total Amount</span>
              <span className="font-mono-nums text-base">
                {formatCurrency(invoice.total)}
              </span>
            </div>
          </div>

          {/* Payment History */}
          {invoice.payments && invoice.payments.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-[var(--text-primary)]">
                Payment History
              </h4>
              <div className="divide-y divide-[var(--border-hairline)] rounded-[var(--radius-md)] border border-[var(--border-hairline)]">
                {invoice.payments.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between px-3.5 py-2 text-xs"
                  >
                    <div>
                      <span className="font-medium text-[var(--text-primary)]">
                        {p.method}
                      </span>
                      {p.reference && (
                        <span className="ml-2 text-[var(--text-muted)]">
                          Ref: {p.reference}
                        </span>
                      )}
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {new Date(p.paid_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </div>
                    </div>
                    <span className="font-mono-nums font-semibold text-[var(--pastel-green-text)]">
                      +{formatCurrency(p.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Inline Record Payment Form */}
          {showPayForm && invoice.status === 'CONFIRMED' && invoice.balance_due > 0 && (
            <form
              onSubmit={handleRecordPayment}
              className="animate-fade-slide-up space-y-3 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-4"
            >
              <div className="text-xs font-semibold text-[var(--text-primary)]">
                Record Payment
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="number"
                  step="0.01"
                  max={invoice.balance_due}
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  placeholder="Amount (₹)"
                  required
                  className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-2 text-xs font-mono-nums text-[var(--text-primary)] focus:border-[var(--brand)] focus:outline-none"
                />
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                  className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--brand)] focus:outline-none"
                >
                  <option value="UPI">UPI</option>
                  <option value="CASH">Cash</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                  <option value="CHEQUE">Cheque</option>
                </select>
                <input
                  type="text"
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  placeholder="Reference (optional)"
                  className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--brand)] focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPayForm(false)}
                  className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-1.5 text-xs text-[var(--text-secondary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={paying}
                  className="rounded-[var(--radius-sm)] bg-[var(--brand)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--brand-hover)] disabled:opacity-50"
                >
                  {paying ? 'Saving...' : 'Save Payment'}
                </button>
              </div>
            </form>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-card)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] active:scale-[0.98]"
            >
              Close
            </button>

            {invoice.status === 'DRAFT' && (
              <button
                type="button"
                onClick={handleConfirmDraft}
                disabled={confirming}
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--brand)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--brand-hover)] disabled:opacity-50"
              >
                <IconCheck className="h-3.5 w-3.5" />
                <span>{confirming ? 'Confirming...' : 'Confirm Invoice'}</span>
              </button>
            )}

            {invoice.status === 'CONFIRMED' && invoice.balance_due > 0 && !showPayForm && (
              <button
                type="button"
                onClick={() => setShowPayForm(true)}
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--brand)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--brand-hover)] active:scale-[0.98]"
              >
                <IconWallet className="h-3.5 w-3.5" />
                <span>Record Payment</span>
              </button>
            )}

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
