import { useEffect, useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import type { InvoiceDraft } from '@shared/index';
import { api } from '../api/client';
import { InvoiceCard } from '../components/InvoiceCard';
import { InvoiceDetailDialog } from '../components/InvoiceDetailDialog';
import { Dialog } from '../components/Dialog';
import {
  IconArrowRight,
  IconInfo,
  IconMic,
  IconSearch,
  IconSparkle,
} from '../components/Icons';

type StatusFilter = 'ALL' | 'CONFIRMED' | 'DRAFT';

export function Dashboard() {
  const [invoices, setInvoices] = useState<InvoiceDraft[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceDraft | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);

  const loadInvoices = useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .listInvoices()
      .then(setInvoices)
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : 'Unable to reach invoice service',
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadInvoices();
  }, [loadInvoices]);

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

  const todayTotal = confirmedToday.reduce((sum, inv) => sum + inv.total, 0);
  const totalRevenue = confirmedAll.reduce((sum, inv) => sum + inv.total, 0);
  const confirmRate =
    invoices.length > 0
      ? Math.round((confirmedAll.length / invoices.length) * 100)
      : 0;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices
      .filter((inv) => {
        if (statusFilter !== 'ALL' && inv.status !== statusFilter) return false;
        if (!q) return true;
        return (
          inv.customer.name.toLowerCase().includes(q) ||
          inv.id.toLowerCase().includes(q)
        );
      })
      .slice(0, 6);
  }, [invoices, search, statusFilter]);

  return (
    <div className="p-5 md:p-8 max-w-6xl mx-auto space-y-6">
      {/* Top Breadcrumb + Header Row (F-Pattern entry) */}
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

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] active:scale-[0.98]"
          >
            <IconInfo className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
            <span>Voice Prompts</span>
          </button>
          <Link
            to="/invoice"
            className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--brand)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--brand-hover)] active:scale-[0.98]"
          >
            <IconMic className="h-3.5 w-3.5" />
            <span>New Voice Invoice</span>
          </Link>
        </div>
      </header>

      {/* Inverted Pyramid — Top Row: 3 Critical KPI Cards */}
      <section aria-label="Key metrics" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="editorial-card p-5 animate-fade-slide-up">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Today&apos;s Revenue
            </span>
            <span className="rounded-full border border-[var(--pastel-green-bdr)] bg-[var(--pastel-green-bg)] px-2 py-0.5 font-mono-nums text-[11px] font-medium text-[var(--pastel-green-text)]">
              {confirmedToday.length} billed
            </span>
          </div>
          <div className="mt-3 font-mono-nums text-2xl font-semibold text-[var(--text-primary)]">
            {loading ? (
              <div className="h-8 w-28 rounded-[var(--radius-sm)] animate-shimmer" />
            ) : (
              `₹${todayTotal.toLocaleString('en-IN')}`
            )}
          </div>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            Confirmed tax invoices today
          </p>
        </div>

        <div
          style={{ animationDelay: '60ms' }}
          className="editorial-card p-5 animate-fade-slide-up"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Total Billed
            </span>
            <span className="rounded-full border border-[var(--pastel-blue-bdr)] bg-[var(--pastel-blue-bg)] px-2 py-0.5 font-mono-nums text-[11px] font-medium text-[var(--pastel-blue-text)]">
              {confirmRate}% rate
            </span>
          </div>
          <div className="mt-3 font-mono-nums text-2xl font-semibold text-[var(--text-primary)]">
            {loading ? (
              <div className="h-8 w-32 rounded-[var(--radius-sm)] animate-shimmer" />
            ) : (
              `₹${totalRevenue.toLocaleString('en-IN')}`
            )}
          </div>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            Across {confirmedAll.length} confirmed invoices
          </p>
        </div>

        <div
          style={{ animationDelay: '120ms' }}
          className="editorial-card p-5 animate-fade-slide-up"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Pending Drafts
            </span>
            <span className="rounded-full border border-[var(--pastel-sand-bdr)] bg-[var(--pastel-sand-bg)] px-2 py-0.5 font-mono-nums text-[11px] font-medium text-[var(--pastel-sand-text)]">
              18% GST
            </span>
          </div>
          <div className="mt-3 font-mono-nums text-2xl font-semibold text-[var(--text-primary)]">
            {loading ? (
              <div className="h-8 w-16 rounded-[var(--radius-sm)] animate-shimmer" />
            ) : (
              draftAll.length
            )}
          </div>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            Awaiting final confirmation
          </p>
        </div>
      </section>

      {/* Middle Band: Actionable Insights (2-card split inspired by reference) */}
      <section className="editorial-card p-5 animate-fade-slide-up" style={{ animationDelay: '150ms' }}>
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <IconSparkle className="h-4 w-4 text-[var(--text-primary)]" />
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Quick Actions &amp; Insights
            </h2>
          </div>
          <span className="text-[11px] text-[var(--text-muted)]">
            Updated live
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <Link
            to="/invoice"
            className="group flex items-center justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--pastel-sand-bdr)] bg-[var(--pastel-sand-bg)]/70 p-4 transition hover:bg-[var(--pastel-sand-bg)]"
          >
            <div>
              <p className="text-xs font-medium text-[var(--pastel-sand-text)]">
                {draftAll.length > 0
                  ? `${draftAll.length} draft invoice waiting for confirmation.`
                  : 'Create an invoice in under 15 seconds using Hindi or Hinglish.'}
              </p>
              <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--pastel-sand-text)]">
                <span>Start voice session</span>
                <IconArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
            <img
              src="/images/voice-wave-art.png"
              alt=""
              aria-hidden="true"
              className="h-14 w-14 shrink-0 object-contain opacity-90"
            />
          </Link>

          <Link
            to="/history"
            className="group flex items-center justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--pastel-green-bdr)] bg-[var(--pastel-green-bg)]/70 p-4 transition hover:bg-[var(--pastel-green-bg)]"
          >
            <div>
              <p className="text-xs font-medium text-[var(--pastel-green-text)]">
                {confirmedAll.length > 0
                  ? `${confirmedAll.length} GST tax invoices ready as downloadable PDFs.`
                  : 'All confirmed invoices automatically generate GST-ready PDFs.'}
              </p>
              <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--pastel-green-text)]">
                <span>Browse invoice ledger</span>
                <IconArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
            <img
              src="/images/empty-ledger.png"
              alt=""
              aria-hidden="true"
              className="h-14 w-14 shrink-0 object-contain opacity-90"
            />
          </Link>
        </div>
      </section>

      {/* Bottom Section: Recent Activity with Search + Filter (Hick's Law) */}
      <section className="editorial-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Recent Activity
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Click any invoice to inspect line items or download PDF
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative">
              <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer..."
                aria-label="Search recent invoices"
                className="w-44 sm:w-56 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] pl-8 pr-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand)] focus:bg-[var(--bg-card)] focus:outline-none"
              />
            </div>

            {/* Minimal Status Filter */}
            <div className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] p-0.5">
              {(['ALL', 'CONFIRMED', 'DRAFT'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`rounded-[4px] px-2.5 py-1 text-[11px] font-medium transition ${
                    statusFilter === tab
                      ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab === 'ALL' ? 'All' : tab === 'CONFIRMED' ? 'Confirmed' : 'Drafts'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {error && (
          <div className="flex items-center justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--pastel-red-bdr)] bg-[var(--pastel-red-bg)] px-4 py-3 text-xs text-[var(--pastel-red-text)]">
            <span>{error}</span>
            <button
              type="button"
              onClick={loadInvoices}
              className="font-semibold underline underline-offset-2"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-2.5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-[72px] rounded-[var(--radius-lg)] animate-shimmer border border-[var(--border-hairline)]"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[var(--radius-md)] border border-dashed border-[var(--border-hairline)] bg-[var(--bg-base)]/50 px-6 py-10 text-center">
            <img
              src="/images/empty-ledger.png"
              alt="Empty invoice ledger"
              className="h-24 w-24 object-contain mb-3"
            />
            <p className="text-sm font-medium text-[var(--text-primary)]">
              {invoices.length === 0
                ? 'No invoices recorded yet'
                : 'No matching invoices found'}
            </p>
            <p className="mt-1 max-w-sm text-xs text-[var(--text-secondary)]">
              {invoices.length === 0
                ? 'Start a voice session to generate your first GST invoice.'
                : 'Try clearing your search or switching the status filter.'}
            </p>
            {invoices.length === 0 && (
              <Link
                to="/invoice"
                className="mt-4 inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--ink-solid)] px-4 py-2 text-xs font-medium text-white transition hover:bg-[var(--ink-hover)]"
              >
                <IconMic className="h-3.5 w-3.5" />
                <span>Create First Invoice</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            {filtered.map((inv, idx) => (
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

      {/* Progressive Disclosure Invoice Detail Modal */}
      <InvoiceDetailDialog
        invoice={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
      />

      {/* Voice Prompts Quick Guide Modal */}
      <Dialog
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        title="Sample Voice Commands"
        subtitle="Speak naturally in Hindi, Hinglish, or English"
      >
        <div className="space-y-3 text-xs text-[var(--text-secondary)]">
          <div className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-base)] p-3.5">
            <div className="font-semibold text-[var(--text-primary)]">
              Create a new invoice
            </div>
            <p className="mt-1 font-mono-nums text-[var(--text-secondary)]">
              &ldquo;Gupta Enterprises ke liye paanch ceiling fan ka invoice bana do&rdquo;
            </p>
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-base)] p-3.5">
            <div className="font-semibold text-[var(--text-primary)]">
              Confirm a draft
            </div>
            <p className="mt-1 font-mono-nums text-[var(--text-secondary)]">
              &ldquo;Haan confirm kar do&rdquo; or click Confirm Invoice
            </p>
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-base)] p-3.5">
            <div className="font-semibold text-[var(--text-primary)]">
              Multiple items
            </div>
            <p className="mt-1 font-mono-nums text-[var(--text-secondary)]">
              &ldquo;Sharma Electricals ko das LED bulb aur do switch board bhejo&rdquo;
            </p>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
