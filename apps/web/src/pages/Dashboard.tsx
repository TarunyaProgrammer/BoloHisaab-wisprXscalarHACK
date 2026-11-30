import { useEffect, useState, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { CustomerSummary, InvoiceDraft } from '@shared/index';
import { api } from '../api/client';
import { InvoiceCard } from '../components/InvoiceCard';
import { InvoiceDetailDialog } from '../components/InvoiceDetailDialog';
import {
  IconArrowRight,
  IconMic,
  IconSearch,
} from '../components/Icons';

type ChartRange = '7d' | '30d';

function formatINR(n: number): string {
  return `₹${n.toLocaleString('en-IN')}`;
}

export function Dashboard() {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState<InvoiceDraft[]>([]);
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [chartRange, setChartRange] = useState<ChartRange>('7d');
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceDraft | null>(null);

  const loadData = useCallback(() => {
    setLoading(true);
    setError(null);
    Promise.all([api.listInvoices(), api.getCustomers()])
      .then(([invs, custs]) => {
        setInvoices(invs);
        setCustomers(custs);
      })
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : 'Unable to reach invoice service',
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const todayStr = new Date().toDateString();
  const confirmedAll = useMemo(
    () => invoices.filter((inv) => inv.status === 'CONFIRMED'),
    [invoices],
  );
  const draftAll = useMemo(
    () => invoices.filter((inv) => inv.status === 'DRAFT'),
    [invoices],
  );
  const confirmedToday = useMemo(
    () =>
      confirmedAll.filter(
        (inv) => new Date(inv.created_at).toDateString() === todayStr,
      ),
    [confirmedAll, todayStr],
  );

  const todaySales = confirmedToday.reduce((sum, inv) => sum + inv.total, 0);
  const totalReceived = confirmedAll.reduce((sum, inv) => sum + inv.amount_paid, 0);
  const totalOutstanding = confirmedAll.reduce((sum, inv) => sum + inv.balance_due, 0);

  const unpaidCustomers = useMemo(
    () =>
      customers
        .filter((c) => c.outstanding > 0)
        .sort((a, b) => b.outstanding - a.outstanding)
        .slice(0, 3),
    [customers],
  );

  // Daily Sales chart data (7d or 30d)
  const chartData = useMemo(() => {
    const days = chartRange === '7d' ? 7 : 30;
    const map = new Map<string, number>();
    const labels: { key: string; label: string }[] = [];

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
      });
      map.set(key, 0);
      labels.push({ key, label });
    }

    for (const inv of confirmedAll) {
      const key = inv.created_at.slice(0, 10);
      if (map.has(key)) {
        map.set(key, (map.get(key) ?? 0) + inv.total);
      }
    }

    return labels.map(({ key, label }) => ({
      date: label,
      sales: map.get(key) ?? 0,
    }));
  }, [confirmedAll, chartRange]);

  const hasChartSales = chartData.some((d) => d.sales > 0);

  const recentFiltered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices
      .filter((inv) => {
        if (!q) return true;
        return (
          inv.customer.name.toLowerCase().includes(q) ||
          inv.id.toLowerCase().includes(q)
        );
      })
      .slice(0, 5);
  }, [invoices, search]);

  return (
    <div className="p-5 md:p-8 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-[var(--text-muted)]">
            Workspace <span className="mx-1.5">/</span> Overview
          </div>
          <div className="mt-1 flex items-center gap-3">
            <h1 className="font-editorial text-3xl text-[var(--text-primary)]">
              Business Overview
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--pastel-green-bdr)] bg-[var(--pastel-green-bg)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--pastel-green-text)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
              <span>Ready</span>
            </span>
          </div>
        </div>

        <Link
          to="/invoice"
          className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--brand)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--brand-hover)] active:scale-[0.98]"
        >
          <IconMic className="h-3.5 w-3.5" />
          <span>Open Voice Assistant</span>
        </Link>
      </header>

      {/* Primary Voice Assistant Prompt Strip */}
      <section className="editorial-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[var(--bg-card)]">
        <div className="space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand)]">
            Voice Assistant
          </div>
          <h2 className="font-editorial text-2xl text-[var(--text-primary)]">
            What would you like to do today?
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Create an invoice, check customer balances, or record a payment in Hindi or Hinglish.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/invoice')}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--brand)] hover:bg-[var(--pastel-blue-bg)]"
          >
            <IconMic className="h-3.5 w-3.5 text-[var(--brand)]" />
            <span>&ldquo;Gupta Enterprises ke liye 5 fan&rdquo;</span>
          </button>
          <Link
            to="/payments"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-base)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <span>Record payment</span>
            <IconArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </section>

      {/* 4 Owner-Focused KPI Cards */}
      <section aria-label="Business metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="editorial-card p-5">
          <div className="text-xs font-medium text-[var(--text-secondary)]">
            Today&apos;s Sales
          </div>
          <div className="mt-2 font-mono-nums text-2xl font-semibold text-[var(--text-primary)]">
            {loading ? (
              <div className="h-8 w-24 rounded animate-shimmer" />
            ) : (
              formatINR(todaySales)
            )}
          </div>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            {confirmedToday.length} confirmed today
          </p>
        </div>

        <div className="editorial-card p-5">
          <div className="text-xs font-medium text-[var(--text-secondary)]">
            Payments Received
          </div>
          <div className="mt-2 font-mono-nums text-2xl font-semibold text-[var(--pastel-green-text)]">
            {loading ? (
              <div className="h-8 w-24 rounded animate-shimmer" />
            ) : (
              formatINR(totalReceived)
            )}
          </div>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            Cash &amp; UPI collected
          </p>
        </div>

        <div className="editorial-card p-5">
          <div className="text-xs font-medium text-[var(--text-secondary)]">
            Outstanding
          </div>
          <div className="mt-2 font-mono-nums text-2xl font-semibold text-[var(--pastel-red-text)]">
            {loading ? (
              <div className="h-8 w-24 rounded animate-shimmer" />
            ) : (
              formatINR(totalOutstanding)
            )}
          </div>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            {unpaidCustomers.length} customer(s) with dues
          </p>
        </div>

        <div className="editorial-card p-5">
          <div className="text-xs font-medium text-[var(--text-secondary)]">
            Pending Drafts
          </div>
          <div className="mt-2 font-mono-nums text-2xl font-semibold text-[var(--pastel-sand-text)]">
            {loading ? (
              <div className="h-8 w-14 rounded animate-shimmer" />
            ) : (
              draftAll.length
            )}
          </div>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            Awaiting confirmation
          </p>
        </div>
      </section>

      {/* Needs Your Attention + Single Daily Sales Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Needs Attention (2 cols) */}
        <section className="lg:col-span-2 editorial-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Needs Your Attention
            </h2>
            <span className="text-[11px] text-[var(--text-muted)]">
              Action items
            </span>
          </div>

          {loading ? (
            <div className="space-y-2.5">
              <div className="h-14 rounded-[var(--radius-md)] animate-shimmer" />
              <div className="h-14 rounded-[var(--radius-md)] animate-shimmer" />
            </div>
          ) : draftAll.length === 0 && unpaidCustomers.length === 0 ? (
            <div className="rounded-[var(--radius-md)] border border-dashed border-[var(--border-hairline)] p-6 text-center">
              <p className="text-xs font-medium text-[var(--text-primary)]">
                All caught up
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                No pending drafts or overdue customer balances.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {draftAll.slice(0, 2).map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--pastel-sand-bdr)] bg-[var(--pastel-sand-bg)]/60 px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-xs font-semibold text-[var(--text-primary)]">
                      {d.customer.name}
                    </div>
                    <div className="text-[11px] text-[var(--pastel-sand-text)]">
                      Draft invoice · {formatINR(d.total)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedInvoice(d)}
                    className="rounded-[var(--radius-sm)] border border-[var(--pastel-sand-bdr)] bg-[var(--bg-card)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    Review
                  </button>
                </div>
              ))}

              {unpaidCustomers.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-base)] px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-xs font-semibold text-[var(--text-primary)]">
                      {c.name}
                    </div>
                    <div className="text-[11px] text-[var(--pastel-red-text)]">
                      Outstanding · {formatINR(c.outstanding)}
                    </div>
                  </div>
                  <Link
                    to="/customers"
                    className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    Collect
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Single Useful Chart: Daily Sales (3 cols) */}
        <section className="lg:col-span-3 editorial-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Sales Over Time
              </h2>
              <p className="text-[11px] text-[var(--text-muted)]">
                Confirmed invoice totals by day
              </p>
            </div>
            <div className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] p-0.5">
              {(['7d', '30d'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setChartRange(r)}
                  className={`rounded-[4px] px-2.5 py-1 text-[11px] font-medium transition ${
                    chartRange === r
                      ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {r === '7d' ? '7 days' : '30 days'}
                </button>
              ))}
            </div>
          </div>

          {!hasChartSales ? (
            <div className="flex h-48 flex-col items-center justify-center rounded-[var(--radius-md)] border border-dashed border-[var(--border-hairline)] bg-[var(--bg-base)]/40 text-center px-4">
              <p className="text-xs font-medium text-[var(--text-primary)]">
                No confirmed sales in the last {chartRange === '7d' ? '7' : '30'} days
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                Confirm an invoice to see your daily sales trend here.
              </p>
            </div>
          ) : (
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EAEAEA" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: '#8A8985' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#8A8985' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`}
                  />
                  <Tooltip
                    cursor={{ fill: '#F3F2EE' }}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #EAEAEA',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                    formatter={(val) => [formatINR(Number(val)), 'Confirmed Sales']}
                  />
                  <Bar dataKey="sales" fill="#2563EB" radius={[4, 4, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* Recent Invoices Ledger */}
      <section className="editorial-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Recent Invoices
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Click any invoice to inspect, confirm, record payment, or download PDF
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer..."
                aria-label="Search recent invoices"
                className="w-44 sm:w-52 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] pl-8 pr-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand)] focus:bg-[var(--bg-card)] focus:outline-none"
              />
            </div>
            <Link
              to="/history"
              className="text-xs font-semibold text-[var(--brand)] hover:underline whitespace-nowrap"
            >
              View ledger →
            </Link>
          </div>
        </div>

        {error && (
          <div className="flex items-center justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--pastel-red-bdr)] bg-[var(--pastel-red-bg)] px-4 py-3 text-xs text-[var(--pastel-red-text)]">
            <span>{error}</span>
            <button type="button" onClick={loadData} className="font-semibold underline">
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-2.5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-[70px] rounded-[var(--radius-lg)] animate-shimmer border border-[var(--border-hairline)]"
              />
            ))}
          </div>
        ) : recentFiltered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[var(--radius-md)] border border-dashed border-[var(--border-hairline)] bg-[var(--bg-base)]/50 px-6 py-10 text-center">
            <img
              src="/images/empty-ledger.png"
              alt="Empty invoice ledger"
              className="h-20 w-20 object-contain mb-3"
            />
            <p className="text-sm font-medium text-[var(--text-primary)]">
              {invoices.length === 0 ? 'No invoices recorded yet' : 'No matching invoices'}
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              {invoices.length === 0
                ? 'Start a voice session to generate your first GST invoice.'
                : 'Try clearing your search filter.'}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {recentFiltered.map((inv, idx) => (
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
      </section>

      <InvoiceDetailDialog
        invoice={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
        onUpdated={(updated) => {
          setSelectedInvoice(updated);
          loadData();
        }}
      />
    </div>
  );
}
