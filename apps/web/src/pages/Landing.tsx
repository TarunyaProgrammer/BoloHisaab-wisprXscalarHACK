import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { animate, stagger } from 'animejs';
import {
  ArrowRight,
  Check,
  FileText,
  Mic,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';

gsap.registerPlugin(ScrollTrigger);

const VOICE_SAMPLES = [
  {
    id: 'mandi',
    phrase: '“Ramesh ji ko paanch kilo pyaaz aur do kilo tamatar ka bill bana do”',
    tag: 'Sabzi Mandi Bill · 3.1s',
    result: 'Ramesh Ji · 5 kg Onion + 2 kg Tomato · ₹340 · Ready for UPI / WhatsApp PDF',
  },
  {
    id: 'invoice',
    phrase: '“Gupta Enterprises ke liye paanch ceiling fan ka invoice bana do”',
    tag: 'GST Invoice Drafted · 4.2s',
    result: 'Gupta Enterprises · 5 × 1200mm Ceiling Fan · ₹11,800 (incl. 18% GST)',
  },
  {
    id: 'udhaar',
    phrase: '“Sharma Hardware ka kitna udhaar baaki hai?”',
    tag: 'Instant Udhaar Lookup · 1.1s',
    result: 'Sharma Hardware · Total Billed ₹35,400 · Received ₹23,600 · Due ₹11,800',
  },
];

const SURVEY_METRICS = [
  {
    pct: 89,
    label: 'Prefer speaking in Hindi / local language over typing English billing forms',
    color: '#2563EB',
  },
  {
    pct: 91,
    label: 'Would adopt digital GST & payment records if it worked by voice alone',
    color: '#16A34A',
  },
  {
    pct: 84,
    label: 'Say voice billing saves 60–90 minutes daily during rush-hour crowds',
    color: '#D97706',
  },
  {
    pct: 78,
    label: 'Lose track of partial udhaar & pending dues on handwritten paper slips',
    color: '#DC2626',
  },
];

export function Landing() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [activeSample, setActiveSample] = useState(0);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero stagger entrance
      gsap.from('.hero-stagger', {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
      });

      // Continuous 3D float on hero transparent phone
      gsap.to('.hero-float-phone', {
        y: -14,
        rotation: 1.2,
        duration: 3.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      // Scroll-triggered section reveals
      gsap.utils.toArray<HTMLElement>('.gsap-reveal-group').forEach((group) => {
        const cards = group.querySelectorAll('.gsap-reveal-card');
        if (cards.length === 0) return;
        gsap.from(cards, {
          y: 32,
          opacity: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: group,
            start: 'top 82%',
            once: true,
          },
        });
      });

      // Survey bar fill animation on scroll
      gsap.from('.survey-bar-fill', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 1.1,
        stagger: 0.14,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.survey-section',
          start: 'top 82%',
          once: true,
        },
      });
    }, rootRef);

    // Anime.js: Counter animations + waveform equalizer bars
    const counterState = { msme: 0, secs: 0, saved: 0 };
    animate(counterState, {
      msme: 63,
      secs: 12,
      saved: 90,
      duration: 1600,
      ease: 'outExpo',
      onUpdate: () => {
        const elMsme = document.getElementById('stat-msme');
        const elSecs = document.getElementById('stat-secs');
        const elSaved = document.getElementById('stat-saved');
        if (elMsme) elMsme.textContent = `${Math.round(counterState.msme)}M+`;
        if (elSecs) elSecs.textContent = `< ${Math.round(counterState.secs)}s`;
        if (elSaved) elSaved.textContent = `${Math.round(counterState.saved)} min`;
      },
    });

    animate('.anime-eq-bar', {
      scaleY: [0.35, 1, 0.45],
      duration: 900,
      delay: stagger(90),
      loop: true,
      alternate: true,
      ease: 'inOutSine',
    });

    return () => ctx.revert();
  }, []);

  const sample = VOICE_SAMPLES[activeSample];

  return (
    <div ref={rootRef} className="min-h-screen bg-[#FFFFFF] text-[var(--text-primary)] overflow-x-hidden">
      {/* Finyon-Inspired Split Asymmetric Hero */}
      <div className="mx-auto max-w-[1360px] p-3 sm:p-5 lg:p-6">
        <section className="relative grid grid-cols-1 lg:grid-cols-12 rounded-[28px] bg-[#FFFFFF] border border-[var(--border-hairline)] overflow-visible">
          {/* Left Cobalt-Blue Gradient Stage + 3D Transparent Phone */}
          <div
            className="relative lg:col-span-6 rounded-[24px] p-6 sm:p-8 flex flex-col justify-between min-h-[440px] lg:min-h-[600px] overflow-visible"
            style={{
              background:
                'linear-gradient(155deg, #EFF6FF 0%, #60A5FA 34%, #2563EB 72%, #1E40AF 100%)',
            }}
          >
            {/* Brand Logo top-left on hero panel */}
            <div className="relative z-20 flex items-center justify-between">
              <div className="rounded-xl bg-white/90 backdrop-blur-md px-3.5 py-2 shadow-sm">
                <BrandLogo />
              </div>

              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 px-3 py-1 text-[11px] font-medium text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4ADE80]" />
                Hindi · Hinglish Ready
              </span>
            </div>

            {/* 3D Floating Transparent Smartphone & Tokens breaking out right edge */}
            <div className="relative z-10 my-auto flex items-center justify-center lg:translate-x-8 py-4">
              <img
                src="/images/hero-3d-phone.png"
                alt="BoloHisaab 3D Voice Invoicing Interface"
                className="hero-float-phone w-full max-w-[430px] object-contain drop-shadow-[0_28px_48px_rgba(15,23,42,0.28)] select-none"
              />
            </div>

            {/* Floating Voice Pill at bottom of blue stage */}
            <div className="relative z-20 flex items-center justify-between rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 px-4 py-3 text-white">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[var(--brand)]">
                  <Mic className="h-4 w-4" />
                </div>
                <div className="text-xs">
                  <div className="font-semibold">“Paanch ceiling fan ka bill bana do”</div>
                  <div className="text-[11px] text-white/80">Auto-calculates 18% GST &amp; PDF</div>
                </div>
              </div>
              <span className="font-mono-nums text-xs font-bold bg-white/20 px-2.5 py-1 rounded-full">
                ₹11,800
              </span>
            </div>
          </div>

          {/* Right Clean White Editorial Column */}
          <div className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-10 lg:pl-14">
            {/* Minimal Top-Right Pill Nav (Finyon style) */}
            <header className="flex flex-wrap items-center justify-end gap-5 text-xs font-medium text-[var(--text-secondary)]">
              <a href="#why" className="hover:text-[var(--text-primary)] transition">
                Why Us
              </a>
              <a href="#stories" className="hover:text-[var(--text-primary)] transition">
                Shopkeepers
              </a>
              <a href="#pricing" className="hover:text-[var(--text-primary)] transition">
                Pricing
              </a>
              <Link
                to="/login"
                className="rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#2B2B2B] active:scale-[0.98]"
              >
                View Demo
              </Link>
            </header>

            {/* Headline + Persuasive Copy */}
            <div className="my-auto py-10 space-y-6">
              <div className="hero-stagger inline-flex items-center gap-2 rounded-full border border-[var(--pastel-sand-bdr)] bg-[var(--pastel-sand-bg)] px-3 py-1 text-[11px] font-semibold text-[var(--pastel-sand-text)]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Stop losing ₹18,000+/yr to forgotten udhaar &amp; manual errors</span>
              </div>

              <h1 className="hero-stagger text-4xl sm:text-5xl xl:text-[56px] font-bold tracking-[-0.03em] leading-[1.05] text-[#111111]">
                Hisaab made{' '}
                <span className="font-editorial font-normal italic text-[var(--brand)]">
                  effortless
                </span>{' '}
                for Indian shops.
              </h1>

              <p className="hero-stagger max-w-md text-[15px] leading-relaxed text-[var(--text-secondary)]">
                Your customers don&apos;t wait while you type English ERP forms. Just speak in
                Hindi or Hinglish — BoloHisaab drafts accurate GST invoices, prints PDFs,
                and tracks every rupee owed to your counter.
              </p>

              <div className="hero-stagger flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--brand)] px-6 py-3 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(37,99,235,0.28)] transition hover:bg-[var(--brand-hover)] active:scale-[0.98]"
                >
                  <span>Start Free Counter Demo</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/invoice"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-base)] px-5 py-3 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
                >
                  <Mic className="h-4 w-4 text-[var(--brand)]" />
                  <span>Try Voice Live</span>
                </Link>
              </div>
            </div>

            {/* Bottom-Right 2 Key Counters (Finyon bottom metric pair) */}
            <div className="hero-stagger grid grid-cols-3 gap-6 border-t border-[var(--border-hairline)] pt-6">
              <div>
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)] mb-1">
                  <Store className="h-3.5 w-3.5 text-[var(--brand)]" />
                  <span>Market</span>
                </div>
                <div id="stat-msme" className="font-mono-nums text-2xl sm:text-3xl font-bold text-[#111111]">
                  63M+
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">
                  Indian MSMEs ready
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)] mb-1">
                  <FileText className="h-3.5 w-3.5 text-[#16A34A]" />
                  <span>Speed</span>
                </div>
                <div id="stat-secs" className="font-mono-nums text-2xl sm:text-3xl font-bold text-[#111111]">
                  &lt; 12s
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">
                  Voice to GST PDF
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)] mb-1">
                  <TrendingUp className="h-3.5 w-3.5 text-[#D97706]" />
                  <span>Time Saved</span>
                </div>
                <div id="stat-saved" className="font-mono-nums text-2xl sm:text-3xl font-bold text-[#111111]">
                  90 min
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">
                  Saved daily per shop
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Interactive "Hear & Feel It" Voice Simulator Strip */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="rounded-[24px] border border-[var(--border-hairline)] bg-[var(--bg-base)] p-6 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand)]">
                Interactive Preview
              </div>
              <h2 className="font-editorial text-3xl text-[var(--text-primary)] mt-1">
                Tap a real dukaan command to see how fast it works
              </h2>
            </div>

            {/* Anime.js animated equalizer */}
            <div className="flex items-center gap-1 h-7 px-3 rounded-full bg-white border border-[var(--border-hairline)]">
              {[0, 1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className="anime-eq-bar w-1 h-4 rounded-full bg-[var(--brand)] origin-center"
                />
              ))}
              <span className="ml-2 text-[11px] font-medium text-[var(--text-secondary)]">
                hi-IN Live
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {VOICE_SAMPLES.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSample(idx)}
                className={`rounded-[var(--radius-lg)] border p-4 text-left transition ${
                  activeSample === idx
                    ? 'border-[var(--brand)] bg-white shadow-[0_6px_20px_rgba(37,99,235,0.08)]'
                    : 'border-[var(--border-hairline)] bg-white/60 hover:bg-white'
                }`}
              >
                <div className="text-[11px] font-semibold text-[var(--brand)]">
                  {item.tag}
                </div>
                <p className="mt-1.5 text-xs font-medium text-[var(--text-primary)] leading-relaxed">
                  {item.phrase}
                </p>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--pastel-green-bdr)] bg-[var(--pastel-green-bg)] px-5 py-3.5">
            <div className="text-xs font-medium text-[var(--pastel-green-text)]">
              <span className="font-semibold">Instant Output: </span>
              <span className="font-mono-nums">{sample.result}</span>
            </div>
            <Link
              to="/invoice"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--pastel-green-text)] hover:underline"
            >
              <span>Speak this yourself</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Sabzi Mandi -> Hi-Fi Digital Bridge Section */}
      <section className="mx-auto max-w-6xl px-6 py-14 gsap-reveal-group">
        <div className="rounded-[28px] border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 sm:p-10 space-y-8 shadow-[0_12px_36px_rgba(15,23,42,0.04)]">
          <div className="max-w-2xl space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand)]">
              Bridging Street Markets to Hi-Fi Accounting
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)]">
              Connecting a neighbourhood sabzi seller to hi-fi digital finance.
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              You don&apos;t need a laptop or English fluency. A vegetable vendor at a noisy
              mandi stall speaks one line — and gets the same digital ledger, PDF
              receipts, and credit-ready records as a modern enterprise.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-11 gap-5 items-center">
            {/* Left: Sabzi Mandi Seller Reality */}
            <div className="gsap-reveal-card lg:col-span-4 rounded-[20px] border border-[var(--border-hairline)] bg-[var(--bg-base)] overflow-hidden">
              <img
                src="/images/shop-sabzi.jpg"
                alt="Indian sabzi mandi vendor using BoloHisaab on smartphone"
                className="h-52 w-full object-cover"
              />
              <div className="p-4 space-y-1.5">
                <span className="inline-block rounded-full bg-[var(--pastel-sand-bg)] border border-[var(--pastel-sand-bdr)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--pastel-sand-text)]">
                  01 · MANDI REALITY
                </span>
                <p className="text-xs font-medium text-[var(--text-primary)]">
                  “Ramesh ji ko 5 kilo pyaaz aur 2 kilo tamatar ka hisaab likh do”
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Spoken in Hindi while weighing produce — zero typing.
                </p>
              </div>
            </div>

            {/* Center: Hi-Fi AI Bridge */}
            <div className="gsap-reveal-card lg:col-span-3 flex flex-col items-center justify-center text-center p-5 rounded-[20px] border border-[var(--pastel-blue-bdr)] bg-[var(--pastel-blue-bg)]/55 space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brand)] text-white shadow-[0_8px_24px_rgba(37,99,235,0.28)]">
                <Mic className="h-5 w-5" />
              </div>
              <div className="text-xs font-semibold text-[var(--pastel-blue-text)]">
                BoloHisaab Voice + AI
              </div>
              <div className="flex items-center gap-1 h-5">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className="anime-eq-bar w-1 h-4 rounded-full bg-[var(--brand)] origin-center"
                  />
                ))}
              </div>
              <p className="text-[11px] leading-relaxed text-[var(--pastel-blue-text)]">
                Extracts customer, items &amp; quantities, locks catalogue rates, and
                updates Postgres in &lt; 12s.
              </p>
            </div>

            {/* Right: Hi-Fi Digital Output */}
            <div className="gsap-reveal-card lg:col-span-4 rounded-[20px] border border-[var(--pastel-green-bdr)] bg-[var(--pastel-green-bg)]/45 p-5 space-y-3.5">
              <span className="inline-block rounded-full bg-[var(--pastel-green-bg)] border border-[var(--pastel-green-bdr)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--pastel-green-text)]">
                02 · HI-FI DIGITAL OUTPUT
              </span>
              <div className="rounded-[var(--radius-md)] bg-white border border-[var(--border-hairline)] p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between font-semibold text-[var(--text-primary)]">
                  <span>Ramesh Ji</span>
                  <span className="font-mono-nums text-[var(--brand)]">₹340</span>
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">
                  5 kg Onion · 2 kg Tomato · PDF Ready
                </div>
              </div>
              <ul className="space-y-1.5 text-[11px] text-[var(--pastel-green-text)]">
                <li className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5" /> Instant shareable PDF &amp; UPI link
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5" /> Automatic daily sales &amp; udhaar ledger
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5" /> Builds verifiable income proof for bank credit
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Local Language Voice Survey Results Section */}
      <section className="survey-section mx-auto max-w-6xl px-6 py-10">
        <div className="rounded-[24px] border border-[var(--border-hairline)] bg-[var(--bg-base)] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand)]">
              Field Discovery Survey · 120+ Local Sellers
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)]">
              Why local-language voice wins over English apps.
            </h2>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              We spoke with sabzi mandi vendors, kirana owners, and hardware dealers across
              Tier 2 &amp; Tier 3 markets. Nearly 9 in 10 said speaking in their own
              language is the difference between using software daily or abandoning it in
              a week.
            </p>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {SURVEY_METRICS.map((item) => (
              <div
                key={item.label}
                className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-white p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-medium text-[var(--text-primary)]">
                    {item.label}
                  </span>
                  <span
                    className="font-mono-nums text-sm font-bold shrink-0"
                    style={{ color: item.color }}
                  >
                    {item.pct}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div
                    className="survey-bar-fill h-full rounded-full"
                    style={{ width: `${item.pct}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Real Indian Local Small Business Photography (Relatability & Social Proof) */}
      <section id="stories" className="mx-auto max-w-6xl px-6 py-14 space-y-8 gsap-reveal-group">
        <div className="max-w-2xl space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand)]">
            Built for Real Indian Counters
          </div>
          <h2 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)]">
            From electrical wholesalers to neighbourhood kirana stores.
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            No English-only forms. No 2-week training. If you can speak to your customer,
            you already know how to use BoloHisaab.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="gsap-reveal-card editorial-card overflow-hidden flex flex-col">
            <img
              src="/images/shop-electrical.jpg"
              alt="Indian electrical and hardware store owner"
              className="h-64 w-full object-cover"
            />
            <div className="p-6 space-y-2.5 flex-1 flex flex-col justify-between">
              <div>
                <span className="inline-block rounded-full bg-[var(--pastel-blue-bg)] border border-[var(--pastel-blue-bdr)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--pastel-blue-text)]">
                  Hardware &amp; Electricals
                </span>
                <h3 className="mt-2.5 font-editorial text-2xl text-[var(--text-primary)]">
                  &ldquo;My staff bills 3× faster during evening rush.&rdquo;
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Instead of hunting through 400 fan &amp; switch SKUs, Rajesh speaks the
                  order aloud. Prices come straight from the catalogue — zero undercharging.
                </p>
              </div>
              <div className="pt-3 border-t border-[var(--border-hairline)] text-[11px] font-medium text-[var(--text-muted)]">
                Gupta Electricals · Sadar Bazar, New Delhi
              </div>
            </div>
          </div>

          <div className="gsap-reveal-card editorial-card overflow-hidden flex flex-col">
            <img
              src="/images/shop-kirana.jpg"
              alt="Indian neighbourhood provision store owner"
              className="h-64 w-full object-cover"
            />
            <div className="p-6 space-y-2.5 flex-1 flex flex-col justify-between">
              <div>
                <span className="inline-block rounded-full bg-[var(--pastel-sand-bg)] border border-[var(--pastel-sand-bdr)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--pastel-sand-text)]">
                  Kirana &amp; General Trade
                </span>
                <h3 className="mt-2.5 font-editorial text-2xl text-[var(--text-primary)]">
                  &ldquo;Zero forgotten udhaar at the end of the month.&rdquo;
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Every partial UPI or cash payment is linked directly to the customer&apos;s
                  invoice ledger, so outstanding dues are visible in one glance.
                </p>
              </div>
              <div className="pt-3 border-t border-[var(--border-hairline)] text-[11px] font-medium text-[var(--text-muted)]">
                Anand Provision Store · Indore, Madhya Pradesh
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why We Are Best (Loss Aversion + Deterministic Safety) */}
      <section id="why" className="border-y border-[var(--border-hairline)] bg-[var(--bg-base)] py-16">
        <div className="mx-auto max-w-6xl px-6 space-y-8 gsap-reveal-group">
          <div className="max-w-xl space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand)]">
              Why Shopkeepers Switch
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)]">
              Built for accuracy, not AI guesswork.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="gsap-reveal-card editorial-card p-6 space-y-2.5">
              <Mic className="h-5 w-5 text-[var(--brand)]" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Bilingual Voice Engine
              </h3>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Understands natural Hinglish, Hindi numbers (&ldquo;paanch&rdquo;,
                &ldquo;das&rdquo;), and asks short clarifying questions when a product
                model is ambiguous.
              </p>
            </div>

            <div className="gsap-reveal-card editorial-card p-6 space-y-2.5">
              <ShieldCheck className="h-5 w-5 text-[#16A34A]" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                100% Deterministic Pricing
              </h3>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                AI only extracts intent. Your database catalogue and backend calculate
                unit prices, 18% GST, and historical invoice totals safely.
              </p>
            </div>

            <div className="gsap-reveal-card editorial-card p-6 space-y-2.5">
              <Wallet className="h-5 w-5 text-[#D97706]" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Payments &amp; Udhaar Tracking
              </h3>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Track partial cash/UPI payments per invoice and see total billed vs.
                outstanding balances for every customer.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Psychological Anchoring Pricing Section */}
      <section id="pricing" className="mx-auto max-w-6xl px-6 py-20 space-y-10 gsap-reveal-group">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand)]">
            Simple Pricing · Less than ₹10/day
          </div>
          <h2 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)]">
            Cheaper than a single billing mistake.
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            A part-time billing clerk costs ₹12,000/month. Start BoloHisaab free — upgrade
            only when your counter grows.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {/* Free Tier */}
          <div className="gsap-reveal-card editorial-card p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="text-xs font-semibold text-[var(--text-secondary)]">
                Starter Counter
              </div>
              <div className="font-mono-nums text-3xl font-bold text-[var(--text-primary)]">
                ₹0<span className="text-xs font-normal text-[var(--text-muted)]">/month</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Perfect for solo shopkeepers trying voice billing.
              </p>
              <ul className="space-y-2 pt-2 text-xs text-[var(--text-secondary)]">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-[#16A34A]" /> Up to 30 voice invoices/mo
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-[#16A34A]" /> GST PDF export
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-[#16A34A]" /> Basic customer ledger
                </li>
              </ul>
            </div>
            <Link
              to="/login"
              className="block text-center rounded-full border border-[var(--border-hairline)] py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-base)] transition"
            >
              Start Free
            </Link>
          </div>

          {/* Pro Tier (Anchor / Most Popular) */}
          <div className="gsap-reveal-card relative rounded-[16px] border-2 border-[var(--brand)] bg-white p-6 shadow-[0_18px_40px_rgba(37,99,235,0.12)] flex flex-col justify-between space-y-6">
            <span className="absolute -top-3 left-6 rounded-full bg-[var(--brand)] px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              Most Popular · Save 90 min/day
            </span>
            <div className="space-y-3">
              <div className="text-xs font-semibold text-[var(--brand)]">
                Vyapar Pro
              </div>
              <div className="font-mono-nums text-3xl font-bold text-[var(--text-primary)]">
                ₹299<span className="text-xs font-normal text-[var(--text-muted)]">/month</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Everything a growing retail shop needs at the counter.
              </p>
              <ul className="space-y-2 pt-2 text-xs text-[var(--text-primary)]">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-[var(--brand)]" /> Unlimited Hindi &amp; Hinglish invoices
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-[var(--brand)]" /> Full udhaar &amp; partial payment tracking
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-[var(--brand)]" /> Unlimited products &amp; customer profiles
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-[var(--brand)]" /> 14-day free trial · Cancel anytime
                </li>
              </ul>
            </div>
            <Link
              to="/login"
              className="block text-center rounded-full bg-[var(--brand)] py-2.5 text-xs font-semibold text-white hover:bg-[var(--brand-hover)] transition"
            >
              Try Vyapar Pro Free
            </Link>
          </div>

          {/* Wholesale Tier */}
          <div className="gsap-reveal-card editorial-card p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="text-xs font-semibold text-[var(--text-secondary)]">
                Wholesale &amp; Multi-Counter
              </div>
              <div className="font-mono-nums text-3xl font-bold text-[var(--text-primary)]">
                ₹799<span className="text-xs font-normal text-[var(--text-muted)]">/month</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                For distributors managing multiple staff &amp; high daily volume.
              </p>
              <ul className="space-y-2 pt-2 text-xs text-[var(--text-secondary)]">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-[#16A34A]" /> Up to 5 staff counters
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-[#16A34A]" /> Priority Gemini voice latency
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-[#16A34A]" /> Dedicated WhatsApp support
                </li>
              </ul>
            </div>
            <Link
              to="/login"
              className="block text-center rounded-full border border-[var(--border-hairline)] py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-base)] transition"
            >
              Launch Demo
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-base)] py-10">
        <div className="mx-auto max-w-6xl px-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <BrandLogo />
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Voice-first Hindi &amp; Hinglish accounting for 63M+ Indian small businesses.
            </p>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#2B2B2B]"
          >
            <span>Open Demo Workspace</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </footer>
    </div>
  );
}
