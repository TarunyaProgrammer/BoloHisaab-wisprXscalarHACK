import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { InvoiceDraft } from '@shared/index';
import { api } from '../api/client';
import { InvoiceCard } from '../components/InvoiceCard';

export function Dashboard() {
  const [invoices, setInvoices] = useState<InvoiceDraft[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .listInvoices()
      .then(setInvoices)
      .catch(() => setInvoices([]))
      .finally(() => setLoading(false));
  }, []);

  const todayStr = new Date().toDateString();
  const confirmedToday = invoices.filter(
    (inv) =>
      inv.status === 'CONFIRMED' &&
      new Date(inv.created_at).toDateString() === todayStr,
  );
  const todayTotal = confirmedToday.reduce((sum, inv) => sum + inv.total, 0);
  const recent = invoices.slice(0, 5);

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Dashboard</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            आज के व्यापार का हिसाब-किताब
          </p>
        </div>
        <Link
          to="/invoice"
          className="inline-flex items-center gap-2 rounded-[var(--radius-md)] bg-[var(--brand)] px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-[var(--brand-glow)]"
        >
          <span>🎤</span>
          <span>नया Invoice बनाएं</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="rounded-[var(--radius-lg)] bg-[var(--bg-card)] border border-white/10 p-5">
          <div className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
            आज के Invoices
          </div>
          <div className="mt-2 font-mono-nums text-3xl font-bold text-[var(--text-primary)]">
            {loading ? '—' : confirmedToday.length}
          </div>
        </div>

        <div className="rounded-[var(--radius-lg)] bg-[var(--bg-card)] border border-white/10 p-5">
          <div className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
            आज का कुल Amount
          </div>
          <div className="mt-2 font-mono-nums text-3xl font-bold text-[var(--brand)]">
            {loading ? '—' : `₹${todayTotal.toLocaleString('en-IN')}`}
          </div>
        </div>

        <div className="rounded-[var(--radius-lg)] bg-[var(--bg-card)] border border-white/10 p-5 sm:col-span-2 lg:col-span-1">
          <div className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
            Total Saved Invoices
          </div>
          <div className="mt-2 font-mono-nums text-3xl font-bold text-[var(--success)]">
            {loading ? '—' : invoices.filter((i) => i.status === 'CONFIRMED').length}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            Recent Invoices
          </h2>
          <Link
            to="/history"
            className="text-xs font-medium text-[var(--brand)] hover:underline"
          >
            View all →
          </Link>
        </div>

        {loading ? (
          <div className="h-24 animate-pulse rounded-[var(--radius-md)] bg-[var(--bg-card)]" />
        ) : recent.length === 0 ? (
          <div className="rounded-[var(--radius-lg)] border border-dashed border-white/10 p-8 text-center text-sm text-[var(--text-secondary)]">
            अभी कोई invoice नहीं है। &ldquo;नया Invoice बनाएं&rdquo; पर क्लिक करें!
          </div>
        ) : (
          <div className="space-y-3">
            {recent.map((inv) => (
              <InvoiceCard
                key={inv.id}
                invoice={inv}
                onDownload={() => window.open(api.pdfUrl(inv.id), '_blank')}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
