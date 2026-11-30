import { useCallback, useEffect, useMemo, useState } from 'react';
import type { InvoiceDraft, PaymentMethod, PaymentRecord } from '@shared/index';
import { api } from '../api/client';
import { Dialog } from '../components/Dialog';
import { IconPlus } from '../components/Icons';
import { useToast } from '../components/Toast';

function formatINR(n: number): string {
  return `₹${n.toLocaleString('en-IN')}`;
}

export function Payments() {
  const { toast } = useToast();
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [invoices, setInvoices] = useState<InvoiceDraft[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [invoiceId, setInvoiceId] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [reference, setReference] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [pays, invs] = await Promise.all([
        api.listPayments(),
        api.listInvoices(),
      ]);
      setPayments(pays);
      setInvoices(invs);
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Unable to load payments.',
        'error',
      );
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const unpaidInvoices = useMemo(
    () =>
      invoices.filter(
        (inv) => inv.status === 'CONFIRMED' && inv.balance_due > 0,
      ),
    [invoices],
  );

  const openModal = () => {
    const first = unpaidInvoices[0];
    setInvoiceId(first?.id ?? '');
    setAmount(first ? String(first.balance_due) : '');
    setMethod('UPI');
    setReference('');
    setModalOpen(true);
  };

  const handleInvoiceChange = (id: string) => {
    setInvoiceId(id);
    const inv = unpaidInvoices.find((i) => i.id === id);
    if (inv) setAmount(String(inv.balance_due));
  };

  const handleRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoiceId) return;
    const amt = Number(amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      toast('Enter a valid amount greater than zero.', 'warning');
      return;
    }
    setSaving(true);
    try {
      await api.recordPayment({
        invoice_id: invoiceId,
        amount: amt,
        method,
        reference: reference.trim() || undefined,
      });
      toast('Payment recorded successfully.', 'success');
      setModalOpen(false);
      void load();
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Failed to record payment.',
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="p-5 md:p-8 max-w-5xl mx-auto space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-[var(--text-muted)]">
            Workspace <span className="mx-1.5">/</span> Payments
          </div>
          <h1 className="font-editorial text-3xl text-[var(--text-primary)] mt-1">
            Payments Ledger
          </h1>
        </div>

        <button
          type="button"
          onClick={openModal}
          disabled={unpaidInvoices.length === 0}
          className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--brand)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--brand-hover)] disabled:opacity-50 active:scale-[0.98]"
        >
          <IconPlus className="h-3.5 w-3.5" />
          <span>Record Payment</span>
        </button>
      </header>

      <div className="editorial-card p-5 flex items-center justify-between">
        <div>
          <div className="text-xs text-[var(--text-secondary)]">
            Total Cash &amp; UPI Collected
          </div>
          <div className="mt-1 font-mono-nums text-2xl font-semibold text-[var(--pastel-green-text)]">
            {formatINR(totalCollected)}
          </div>
        </div>
        <div className="text-right text-xs text-[var(--text-muted)]">
          <div>{payments.length} transaction(s)</div>
          <div>{unpaidInvoices.length} invoice(s) awaiting payment</div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-2.5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-[var(--radius-md)] animate-shimmer border border-[var(--border-hairline)]" />
          ))}
        </div>
      ) : payments.length === 0 ? (
        <div className="editorial-card p-10 text-center">
          <p className="text-sm font-medium text-[var(--text-primary)]">
            No payments recorded yet
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Record payments against confirmed invoices to track cash collected and udhaar.
          </p>
        </div>
      ) : (
        <div className="editorial-card divide-y divide-[var(--border-hairline)]">
          {payments.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 text-xs"
            >
              <div>
                <div className="font-semibold text-[var(--text-primary)]">
                  {p.customer_name ?? 'Customer'}
                </div>
                <div className="mt-0.5 text-[var(--text-muted)]">
                  <span className="font-mono-nums">
                    #INV-{p.invoice_id.slice(-8).toUpperCase()}
                  </span>
                  <span className="mx-1.5">·</span>
                  <span>{p.method}</span>
                  {p.reference && (
                    <>
                      <span className="mx-1.5">·</span>
                      <span>Ref: {p.reference}</span>
                    </>
                  )}
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono-nums text-sm font-semibold text-[var(--pastel-green-text)]">
                  +{formatINR(p.amount)}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {new Date(p.paid_at).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Record Payment"
        subtitle="Apply a payment to a confirmed invoice"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleRecord} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-medium text-[var(--text-primary)] mb-1">
              Invoice
            </label>
            <select
              value={invoiceId}
              onChange={(e) => handleInvoiceChange(e.target.value)}
              required
              className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] px-3 py-2 text-xs focus:border-[var(--brand)] focus:bg-[var(--bg-card)] focus:outline-none"
            >
              {unpaidInvoices.map((inv) => (
                <option key={inv.id} value={inv.id}>
                  {inv.customer.name} · #INV-{inv.id.slice(-8).toUpperCase()} (Due{' '}
                  {formatINR(inv.balance_due)})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-[var(--text-primary)] mb-1">
                Amount (₹)
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] px-3 py-2 text-xs font-mono-nums focus:border-[var(--brand)] focus:bg-[var(--bg-card)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-medium text-[var(--text-primary)] mb-1">
                Method
              </label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] px-3 py-2 text-xs focus:border-[var(--brand)] focus:bg-[var(--bg-card)] focus:outline-none"
              >
                <option value="UPI">UPI</option>
                <option value="CASH">Cash</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="CHEQUE">Cheque</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-medium text-[var(--text-primary)] mb-1">
              Reference / UTR (optional)
            </label>
            <input
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="e.g. UPI-431299"
              className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] px-3 py-2 text-xs focus:border-[var(--brand)] focus:bg-[var(--bg-card)] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] px-3.5 py-2 font-medium text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-[var(--radius-sm)] bg-[var(--brand)] px-4 py-2 font-semibold text-white hover:bg-[var(--brand-hover)] disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Payment'}
            </button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
