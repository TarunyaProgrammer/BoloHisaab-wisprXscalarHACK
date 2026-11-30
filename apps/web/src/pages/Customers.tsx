import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CustomerSummary, InvoiceDraft } from '@shared/index';
import { api } from '../api/client';
import { Dialog } from '../components/Dialog';
import { PaymentStatusBadge } from '../components/StatusBadge';
import { IconPlus, IconSearch } from '../components/Icons';
import { useToast } from '../components/Toast';

function formatINR(n: number): string {
  return `₹${n.toLocaleString('en-IN')}`;
}

export function Customers() {
  const { toast } = useToast();
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [invoices, setInvoices] = useState<InvoiceDraft[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<CustomerSummary | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [gstin, setGstin] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [custs, invs] = await Promise.all([
        api.getCustomers(),
        api.listInvoices(),
      ]);
      setCustomers(custs);
      setInvoices(invs);
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Unable to load customers.',
        'error',
      );
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.phone ?? '').toLowerCase().includes(q),
    );
  }, [customers, search]);

  const selectedInvoices = useMemo(() => {
    if (!selected) return [];
    return invoices.filter(
      (inv) => inv.customer.id === selected.id && inv.status === 'CONFIRMED',
    );
  }, [invoices, selected]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await api.createCustomer({
        name: name.trim(),
        phone: phone.trim() || null,
        address: address.trim() || null,
        gstin: gstin.trim() || null,
      });
      toast('Customer added successfully.', 'success');
      setAddOpen(false);
      setName('');
      setPhone('');
      setAddress('');
      setGstin('');
      void load();
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Failed to create customer.',
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-5 md:p-8 max-w-5xl mx-auto space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-[var(--text-muted)]">
            Workspace <span className="mx-1.5">/</span> Customers
          </div>
          <h1 className="font-editorial text-3xl text-[var(--text-primary)] mt-1">
            Customers &amp; Udhaar
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer..."
              className="w-48 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-card)] pl-8 pr-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand)] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--brand)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--brand-hover)] active:scale-[0.98]"
          >
            <IconPlus className="h-3.5 w-3.5" />
            <span>Add Customer</span>
          </button>
        </div>
      </header>

      {loading ? (
        <div className="space-y-2.5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-[var(--radius-lg)] animate-shimmer border border-[var(--border-hairline)]" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="editorial-card p-10 text-center">
          <p className="text-sm font-medium text-[var(--text-primary)]">No customers found</p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Add a customer to start tracking invoices and outstanding balances.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelected(c)}
              style={{ animationDelay: `${idx * 40}ms` }}
              className="animate-fade-slide-up editorial-card editorial-card-interactive p-5 text-left space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {c.name}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    {c.phone || 'No phone recorded'} · {c.invoice_count} invoice(s)
                  </p>
                </div>
                {c.outstanding > 0 ? (
                  <span className="rounded-full border border-[var(--pastel-red-bdr)] bg-[var(--pastel-red-bg)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--pastel-red-text)]">
                    Due {formatINR(c.outstanding)}
                  </span>
                ) : (
                  <span className="rounded-full border border-[var(--pastel-green-bdr)] bg-[var(--pastel-green-bg)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--pastel-green-text)]">
                    Settled
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 border-t border-[var(--border-hairline)] pt-3 text-xs">
                <div>
                  <div className="text-[11px] text-[var(--text-muted)]">Total Billed</div>
                  <div className="font-mono-nums font-semibold text-[var(--text-primary)]">
                    {formatINR(c.total_billed)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--text-muted)]">Received</div>
                  <div className="font-mono-nums font-semibold text-[var(--pastel-green-text)]">
                    {formatINR(c.total_received)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--text-muted)]">Outstanding</div>
                  <div className="font-mono-nums font-semibold text-[var(--pastel-red-text)]">
                    {formatINR(c.outstanding)}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Customer Profile Dialog */}
      <Dialog
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.name ?? 'Customer Profile'}
        subtitle={
          selected
            ? `${selected.phone ?? 'No phone'}${selected.gstin ? ` · GSTIN: ${selected.gstin}` : ''}`
            : undefined
        }
        maxWidth="max-w-xl"
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-base)] p-3">
                <div className="text-[11px] text-[var(--text-muted)]">Total Billed</div>
                <div className="mt-1 font-mono-nums text-base font-semibold text-[var(--text-primary)]">
                  {formatINR(selected.total_billed)}
                </div>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--pastel-green-bdr)] bg-[var(--pastel-green-bg)]/60 p-3">
                <div className="text-[11px] text-[var(--pastel-green-text)]">Received</div>
                <div className="mt-1 font-mono-nums text-base font-semibold text-[var(--pastel-green-text)]">
                  {formatINR(selected.total_received)}
                </div>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--pastel-red-bdr)] bg-[var(--pastel-red-bg)]/60 p-3">
                <div className="text-[11px] text-[var(--pastel-red-text)]">Outstanding</div>
                <div className="mt-1 font-mono-nums text-base font-semibold text-[var(--pastel-red-text)]">
                  {formatINR(selected.outstanding)}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-[var(--text-primary)]">
                Confirmed Invoices
              </h4>
              {selectedInvoices.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">
                  No confirmed invoices for this customer yet.
                </p>
              ) : (
                <div className="divide-y divide-[var(--border-hairline)] rounded-[var(--radius-md)] border border-[var(--border-hairline)]">
                  {selectedInvoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="flex items-center justify-between px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <span className="font-mono-nums font-medium text-[var(--text-primary)]">
                          #INV-{inv.id.slice(-8).toUpperCase()}
                        </span>
                        <span className="ml-2 text-[var(--text-muted)]">
                          {new Date(inv.created_at).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <PaymentStatusBadge status={inv.payment_status} />
                        <span className="font-mono-nums font-semibold text-[var(--text-primary)]">
                          {formatINR(inv.total)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Dialog>

      {/* Add Customer Dialog */}
      <Dialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add New Customer"
        subtitle="Create a customer record for voice invoicing"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreate} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-medium text-[var(--text-primary)] mb-1">
              Customer Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Verma Electricals"
              className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] px-3 py-2 text-xs focus:border-[var(--brand)] focus:bg-[var(--bg-card)] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-medium text-[var(--text-primary)] mb-1">
              Phone Number
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91-9876543210"
              className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] px-3 py-2 text-xs focus:border-[var(--brand)] focus:bg-[var(--bg-card)] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-medium text-[var(--text-primary)] mb-1">
              GSTIN (optional)
            </label>
            <input
              type="text"
              value={gstin}
              onChange={(e) => setGstin(e.target.value)}
              placeholder="07AABCU9603R1ZM"
              className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] px-3 py-2 text-xs font-mono-nums focus:border-[var(--brand)] focus:bg-[var(--bg-card)] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-medium text-[var(--text-primary)] mb-1">
              Address (optional)
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Shop 12, Main Market"
              className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] px-3 py-2 text-xs focus:border-[var(--brand)] focus:bg-[var(--bg-card)] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] px-3.5 py-2 font-medium text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-[var(--radius-sm)] bg-[var(--brand)] px-4 py-2 font-semibold text-white hover:bg-[var(--brand-hover)] disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Customer'}
            </button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
