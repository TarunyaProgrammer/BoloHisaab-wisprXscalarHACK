import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Mic,
  ShieldCheck,
  Store,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';

export function Landing() {
  return (
    <div className="min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-card)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
          <BrandLogo />

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-[var(--text-secondary)]">
            <a href="#why" className="hover:text-[var(--text-primary)] transition">
              Why BoloHisaab
            </a>
            <a href="#workflow" className="hover:text-[var(--text-primary)] transition">
              How it Works
            </a>
            <a href="#impact" className="hover:text-[var(--text-primary)] transition">
              Vision &amp; Impact
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-subtle)]"
            >
              Sign In
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--brand)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--brand-hover)]"
            >
              <span>Launch Demo</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--bg-card)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full blur-3xl opacity-45"
          style={{
            background:
              'radial-gradient(circle, rgba(37,99,235,0.18) 0%, rgba(251,243,219,0.45) 60%, transparent 100%)',
          }}
        />

        <div className="mx-auto grid max-w-6xl grid-cols-1 lg:grid-cols-12 items-center gap-10 px-6 py-16 md:py-24">
          <div className="lg:col-span-7 space-y-6 animate-fade-slide-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--pastel-blue-bdr)] bg-[var(--pastel-blue-bg)] px-3 py-1 text-[11px] font-medium text-[var(--pastel-blue-text)]">
              <Mic className="h-3.5 w-3.5" />
              <span>Voice-First Hindi &amp; Hinglish Invoicing for Indian SMBs</span>
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[56px] text-[var(--text-primary)] leading-[1.06]">
              Your shop runs on voice.{' '}
              <span className="text-[var(--brand)]">Your hisaab should too.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
              Stop forcing Indian retailers to tap through English accounting menus while
              customers wait at the counter. Speak naturally in Hindi or Hinglish —
              BoloHisaab drafts GST tax invoices, tracks payments, and remembers every{' '}
              <span className="font-medium text-[var(--text-primary)]">udhaar</span>{' '}
              in seconds.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--ink-solid)] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[var(--ink-hover)] active:scale-[0.98]"
              >
                <span>Open Demo Workspace</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/invoice"
                className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] px-5 py-3 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]"
              >
                <Mic className="h-4 w-4 text-[var(--brand)]" />
                <span>Try Voice Assistant Live</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-3 text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                Deterministic GST &amp; catalogue math
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                Instant PDF tax invoices
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                Built for Tier 2 &amp; Tier 3 retail
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-md rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-base)] p-6 space-y-5">
              <img
                src="/images/landing-hero-shop.png"
                alt="BoloHisaab shopkeeper voice invoicing illustration"
                className="w-full h-56 object-contain mx-auto"
              />
              <div className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span>SPOKEN AT THE COUNTER</span>
                  <span className="text-[#16A34A] font-medium">hi-IN</span>
                </div>
                <p className="font-editorial text-xl text-[var(--text-primary)]">
                  &ldquo;Gupta Enterprises ke liye paanch ceiling fan ka invoice bana do&rdquo;
                </p>
                <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-2.5 text-xs">
                  <span className="text-[var(--text-secondary)]">5 × 1200mm Ceiling Fan + 18% GST</span>
                  <span className="font-mono-nums font-semibold text-[var(--brand)]">
                    ₹11,800
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why BoloHisaab — User POV */}
      <section id="why" className="mx-auto max-w-6xl px-6 py-20 space-y-10">
        <div className="max-w-2xl space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand)]">
            Why We Built This
          </div>
          <h2 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)]">
            Accounting software wasn&apos;t built for a busy Indian dukaan.
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            63 million+ small businesses power India&apos;s economy, yet most still rely on
            paper bahi-khata because desktop ERPs slow down the counter.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="editorial-card p-6 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--pastel-blue-bg)] text-[var(--pastel-blue-text)]">
              <Mic className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              Zero typing at rush hour
            </h3>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              When three customers are waiting, searching drop-downs and typing SKUs breaks
              your flow. Speak one sentence in Hindi or Hinglish and review the draft in
              real time.
            </p>
          </div>

          <div className="editorial-card p-6 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--pastel-sand-bg)] text-[var(--pastel-sand-text)]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              AI understands, backend calculates
            </h3>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              LLMs never do financial math here. Gemini extracts customer names and
              quantities, while PostgreSQL &amp; our pricing engine lock in exact catalogue
              rates and GST.
            </p>
          </div>

          <div className="editorial-card p-6 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--pastel-green-bg)] text-[var(--pastel-green-text)]">
              <Wallet className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              Every rupee &amp; udhaar accounted for
            </h3>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Know immediately how much you billed today, how much cash or UPI actually
              arrived, and which customers still have pending balances.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="workflow" className="border-y border-[var(--border-hairline)] bg-[var(--bg-card)] py-20">
        <div className="mx-auto max-w-6xl px-6 space-y-10">
          <div className="max-w-xl space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand)]">
              How It Works
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)]">
              From spoken request to GST PDF in three steps.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-base)] p-6 space-y-2.5">
              <span className="font-mono-nums text-xs font-semibold text-[var(--brand)]">
                01 · SPEAK
              </span>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Tap the Voice Orb &amp; speak naturally
              </h3>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Say who the bill is for and what items they bought. Clarify missing models
                through quick conversational follow-ups.
              </p>
            </div>

            <div className="rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-base)] p-6 space-y-2.5">
              <span className="font-mono-nums text-xs font-semibold text-[var(--brand)]">
                02 · VERIFY
              </span>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Review live itemized GST draft
              </h3>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Your draft appears side-by-side with unit rates, quantities, 18% GST, and
                exact total before anything is finalized.
              </p>
            </div>

            <div className="rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-base)] p-6 space-y-2.5">
              <span className="font-mono-nums text-xs font-semibold text-[var(--brand)]">
                03 · COLLECT
              </span>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Confirm, share PDF &amp; track payments
              </h3>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                One tap generates a clean GST tax invoice PDF and updates your customer
                udhaar ledger automatically.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Impact & Vision */}
      <section id="impact" className="mx-auto max-w-6xl px-6 py-20">
        <div className="editorial-card p-8 md:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--pastel-green-text)]">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Vision &amp; Livelihoods Impact</span>
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)]">
              Giving every neighbourhood retailer an invisible back-office.
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              When a hardware dealer, kirana owner, or electrical wholesaler can generate
              accurate GST invoices and track credit simply by speaking, they save 1–2
              hours daily, eliminate pricing errors, and build verifiable financial records
              for formal credit.
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
            <div className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-base)] p-4">
              <Store className="h-5 w-5 text-[var(--brand)] mb-2" />
              <div className="font-mono-nums text-xl font-bold text-[var(--text-primary)]">
                63M+
              </div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                Indian MSMEs &amp; retail shops
              </div>
            </div>
            <div className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-base)] p-4">
              <FileText className="h-5 w-5 text-[#16A34A] mb-2" />
              <div className="font-mono-nums text-xl font-bold text-[var(--text-primary)]">
                &lt; 15s
              </div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                Voice to GST invoice PDF
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-card)] py-10">
        <div className="mx-auto max-w-6xl px-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <BrandLogo />
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Voice-first Hindi &amp; Hinglish accounting for Indian small businesses.
            </p>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--brand)] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[var(--brand-hover)]"
          >
            <span>Enter Demo Workspace</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </footer>
    </div>
  );
}
