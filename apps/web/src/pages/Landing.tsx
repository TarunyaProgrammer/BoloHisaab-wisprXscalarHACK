import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { animate, stagger } from 'animejs';
import {
  ArrowRight,
  Check,
  ChevronDown,
  FileText,
  Mic,
  ShieldCheck,
  Store,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { IndiaVoiceMap } from '../components/IndiaVoiceMap';

gsap.registerPlugin(ScrollTrigger);

const VOICE_SAMPLES = [
  {
    id: 'mandi',
    phrase: '“Ramesh ji ko paanch kilo pyaaz aur do kilo tamatar ka bill bana do”',
    tag: 'Sabzi Mandi · 3.1s',
    result: 'Ramesh Ji · 5 kg Onion + 2 kg Tomato · ₹340 · PDF & UPI Ready',
  },
  {
    id: 'invoice',
    phrase: '“Gupta Enterprises ke liye paanch ceiling fan ka invoice bana do”',
    tag: 'Electricals · 4.2s',
    result: 'Gupta Enterprises · 5 × 1200mm Ceiling Fan · ₹11,800 (incl. 18% GST)',
  },
  {
    id: 'udhaar',
    phrase: '“Sharma Hardware ka kitna udhaar baaki hai?”',
    tag: 'Udhaar Lookup · 1.1s',
    result: 'Sharma Hardware · Billed ₹35,400 · Received ₹23,600 · Due ₹11,800',
  },
];

const SLIDER_CARDS = [
  {
    image: '/images/shop-sabzi.jpg',
    sector: 'Sabzi Mandi · Delhi',
    stat: '89%',
    insight: 'Prefer speaking in Hindi or local language over typing English billing forms.',
    quote: '“Paanch kilo pyaaz aur do kilo tamatar — bolte hi bill ban jaata hai.”',
  },
  {
    image: '/images/shop-electrical.jpg',
    sector: 'Electricals · Sadar Bazar',
    stat: '91%',
    insight: 'Would adopt digital GST & payment records if it worked by voice alone.',
    quote: '“No hunting through 400 fan SKUs during evening rush hour.”',
  },
  {
    image: '/images/shop-kirana.jpg',
    sector: 'Kirana Store · Indore',
    stat: '78%',
    insight: 'Lose track of partial udhaar & pending dues on handwritten paper slips.',
    quote: '“Every UPI & cash payment stays linked to the customer automatically.”',
  },
  {
    image: '/images/shop-tailor.jpg',
    sector: 'Boutique & Tailoring · Jaipur',
    stat: '84%',
    insight: 'Say voice billing saves 60–90 minutes daily at the shop counter.',
    quote: '“My hands stay free with cloth & tape while BoloHisaab writes the bill.”',
  },
];

export function Landing() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [activeSample, setActiveSample] = useState(0);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 20,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
      });

      gsap.from('.hero-map-enter', {
        scale: 0.95,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
      });

      gsap.utils.toArray<HTMLElement>('.gsap-band').forEach((band) => {
        const items = band.querySelectorAll('.gsap-band-item');
        if (items.length === 0) return;
        gsap.from(items, {
          y: 24,
          opacity: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: band,
            start: 'top 84%',
            once: true,
          },
        });
      });
    }, rootRef);

    const counterState = { msme: 0, secs: 0, saved: 0 };
    animate(counterState, {
      msme: 63,
      secs: 12,
      saved: 90,
      duration: 1400,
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
    <div ref={rootRef} className="min-h-screen w-full bg-[#FFFFFF] text-[var(--text-primary)] overflow-x-hidden">
      {/* ── 100vw × 100vh PATRIOTIC HERO ────────────────────────────────────── */}
      <section className="relative w-screen min-h-screen lg:h-screen flex flex-col justify-between overflow-hidden bg-[#0B1D16] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 72% 48%, rgba(16, 185, 129, 0.20) 0%, rgba(251, 191, 36, 0.06) 40%, transparent 68%), radial-gradient(circle at 12% 18%, rgba(37, 99, 235, 0.14) 0%, transparent 48%)',
          }}
        />

        {/* Top Navigation */}
        <header className="relative z-20 mx-auto max-w-[1440px] w-full px-6 lg:px-14 pt-5 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-2.5 select-none">
            <svg className="h-7 w-7 shrink-0" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <rect width="64" height="64" rx="14" fill="#FFFFFF" fillOpacity="0.12" />
              <rect x="14" y="13" width="24" height="34" rx="4" stroke="#FFFFFF" strokeWidth="2.5" />
              <path d="M20 22H32M20 29H28" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="44" cy="40" r="11.5" fill="#4ADE80" stroke="#0B1D16" strokeWidth="3" />
              <path d="M40 40V40.01M44 36V44M48 38.5V41.5" stroke="#0B1D16" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
            <span className="font-editorial text-xl font-bold tracking-tight text-white">
              BoloHisaab
            </span>
          </div>

          <nav className="flex items-center gap-6 text-xs font-medium text-white/75">
            <a href="#voice-demo" className="hidden md:inline hover:text-white transition">
              Voice Demo
            </a>
            <a href="#mandi-bridge" className="hidden md:inline hover:text-white transition">
              Sabzi to Hi-Fi
            </a>
            <a href="#stories" className="hidden md:inline hover:text-white transition">
              Voices of India
            </a>
            <a href="#pricing" className="hidden md:inline hover:text-white transition">
              Pricing
            </a>
            <Link
              to="/login"
              className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#111111] transition hover:bg-[#10B981]"
            >
              View Demo
            </Link>
          </nav>
        </header>

        {/* Center Hero Split */}
        <div className="relative z-10 mx-auto max-w-[1440px] w-full px-6 lg:px-14 my-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">
          <div className="lg:col-span-6 space-y-5">
            <div className="hero-stagger inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/10 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-semibold text-white">
              <span className="inline-flex h-2 w-5 overflow-hidden rounded-sm">
                <span className="flex-1 bg-[#FF9933]" />
                <span className="flex-1 bg-white" />
                <span className="flex-1 bg-[#138808]" />
              </span>
              <span>Built for India, by India · Voice-First Accounting</span>
            </div>

            <h1 className="hero-stagger font-editorial text-3xl sm:text-5xl xl:text-[52px] font-bold tracking-[-0.03em] leading-[1.06] text-white">
              India has a billion voices.{' '}
              <span className="block text-[#34D399]">Hisaab built for them.</span>
            </h1>

            <p className="hero-stagger max-w-xl text-sm sm:text-base leading-relaxed text-white/75">
              Connecting every sabzi mandi stall, kirana counter, and hardware store across
              Bharat to hi-fi digital finance. Speak naturally in Hindi or Hinglish —
              generate GST invoices, PDFs, and track every rupee of{' '}
              <span className="text-white font-medium">udhaar</span> in seconds.
            </p>

            <div className="hero-stagger flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-6 py-3 text-xs font-semibold text-[#0B1D16] transition hover:bg-[#34D399]"
              >
                <span>Go to workspace</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/invoice"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3 text-xs font-semibold text-white transition hover:bg-white/15"
              >
                <Mic className="h-4 w-4 text-[#4ADE80]" />
                <span>Try Voice Assistant</span>
              </Link>
            </div>

            <div className="hero-stagger grid grid-cols-3 gap-6 border-t border-white/10 pt-5 max-w-lg">
              <div>
                <div className="flex items-center gap-1.5 text-[10px] text-white/55 mb-1">
                  <Store className="h-3.5 w-3.5 text-[#FBBF24]" />
                  <span>BHARAT MSMEs</span>
                </div>
                <div id="stat-msme" className="font-mono-nums text-2xl sm:text-3xl font-bold text-white">
                  63M+
                </div>
                <div className="text-[11px] text-white/65">Local shops ready</div>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-[10px] text-white/55 mb-1">
                  <FileText className="h-3.5 w-3.5 text-[#4ADE80]" />
                  <span>VOICE TO PDF</span>
                </div>
                <div id="stat-secs" className="font-mono-nums text-2xl sm:text-3xl font-bold text-white">
                  &lt; 12s
                </div>
                <div className="text-[11px] text-white/65">Instant GST invoice</div>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-[10px] text-white/55 mb-1">
                  <TrendingUp className="h-3.5 w-3.5 text-[#34D399]" />
                  <span>TIME SAVED</span>
                </div>
                <div id="stat-saved" className="font-mono-nums text-2xl sm:text-3xl font-bold text-white">
                  90 min
                </div>
                <div className="text-[11px] text-white/65">Daily per counter</div>
              </div>
            </div>
          </div>

          {/* Right: Geographically Accurate Dotted India Map */}
          <div className="lg:col-span-6 hero-map-enter">
            <IndiaVoiceMap />
          </div>
        </div>

        {/* Bottom Scroll Cue */}
        <div className="relative z-20 pb-5 flex justify-center">
          <a
            href="#voice-demo"
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white/55 hover:text-white transition"
          >
            <span>See how a sabzi vendor bills in 10 seconds</span>
            <ChevronDown className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>

      {/* ── UNIFIED NARRATIVE 1: Interactive Voice Demo + 3D Phone ──────────── */}
      <section id="voice-demo" className="w-full bg-white py-20 border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-14 grid grid-cols-1 lg:grid-cols-12 items-center gap-12">
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand)]">
                  01 · Speak Your Language
                </div>
                <h2 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)] mt-1">
                  Tap a real dukaan command to see how fast it works
                </h2>
              </div>

              <div className="flex items-center gap-1.5 h-8 px-3.5 rounded-full bg-[var(--bg-base)] border border-[var(--border-hairline)]">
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

            <div className="space-y-3">
              {VOICE_SAMPLES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSample(idx)}
                  className={`w-full rounded-2xl border p-4 text-left transition flex flex-wrap items-center justify-between gap-3 ${
                    activeSample === idx
                      ? 'border-[var(--brand)] bg-[#F8FAFF] shadow-[0_6px_20px_rgba(37,99,235,0.08)]'
                      : 'border-[var(--border-hairline)] bg-white hover:bg-[var(--bg-base)]'
                  }`}
                >
                  <div>
                    <div className="text-[11px] font-semibold text-[var(--brand)]">
                      {item.tag}
                    </div>
                    <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                      {item.phrase}
                    </p>
                  </div>
                  <ArrowRight
                    className={`h-4 w-4 shrink-0 transition ${
                      activeSample === idx ? 'text-[var(--brand)] translate-x-0.5' : 'text-[var(--text-muted)]'
                    }`}
                  />
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--pastel-green-bdr)] bg-[var(--pastel-green-bg)] px-5 py-4">
              <div className="text-xs sm:text-sm text-[var(--pastel-green-text)]">
                <span className="font-semibold">Instant Output: </span>
                <span className="font-mono-nums">{sample.result}</span>
              </div>
              <Link
                to="/invoice"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--pastel-green-text)] hover:underline"
              >
                <span>Speak this live</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <img
              src="/images/hero-3d-phone.png"
              alt="BoloHisaab 3D Voice Invoicing Mobile View"
              className="w-full max-w-[380px] object-contain drop-shadow-[0_24px_48px_rgba(15,23,42,0.16)] select-none"
            />
          </div>
        </div>
      </section>

      {/* ── UNIFIED NARRATIVE 2: Sabzi Mandi -> Hi-Fi Continuous Split ──────── */}
      <section
        id="mandi-bridge"
        className="gsap-band w-full bg-[#F7F8F6] border-b border-[var(--border-hairline)]"
      >
        <div className="mx-auto max-w-[1440px] grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="gsap-band-item lg:col-span-6 relative min-h-[380px] lg:min-h-[540px]">
            <img
              src="/images/shop-sabzi.jpg"
              alt="Indian sabzi mandi vendor using BoloHisaab on smartphone"
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent flex items-end p-8 lg:p-12"
            >
              <div className="text-white space-y-1.5 max-w-md">
                <span className="inline-block rounded-full bg-white/20 backdrop-blur-md px-3 py-0.5 text-[11px] font-semibold">
                  02 · MANDI TO HI-FI
                </span>
                <p className="font-editorial text-2xl">
                  “Ramesh ji ko 5 kilo pyaaz aur 2 kilo tamatar ka hisaab likh do”
                </p>
                <p className="text-xs text-white/80">
                  Wet hands, busy stall, zero English keyboard — just natural speech.
                </p>
              </div>
            </div>
          </div>

          <div className="gsap-band-item lg:col-span-6 px-6 lg:px-14 py-14 lg:py-20 flex flex-col justify-center space-y-7">
            <div className="space-y-3">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand)]">
                Connecting Street Markets to Hi-Fi Finance
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)]">
                From sabzi mandi stall to hi-fi digital accounting in one breath.
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                A vegetable seller shouldn&apos;t need a laptop or accounting degree.
                BoloHisaab turns their everyday spoken Hindi into enterprise-grade
                records — giving them the same digital power as a modern store.
              </p>
            </div>

            <div className="space-y-4 border-l-2 border-[var(--brand)] pl-5">
              <div>
                <div className="text-xs font-semibold text-[var(--text-primary)]">
                  Instant Structured Receipt &amp; PDF
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Ramesh Ji · 5 kg Onion + 2 kg Tomato · ₹340 — ready for WhatsApp &amp; UPI.
                </p>
              </div>
              <div>
                <div className="text-xs font-semibold text-[var(--text-primary)]">
                  Automatic Udhaar &amp; Partial Payments
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Never lose track of ₹500 or ₹2,000 owed at the end of a busy market day.
                </p>
              </div>
              <div>
                <div className="text-xs font-semibold text-[var(--text-primary)]">
                  Verifiable Income Proof for Bank Credit
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Every spoken bill builds a clean digital trail that unlocks formal MSME loans.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── UNIFIED NARRATIVE 3: Auto-Moving Shopkeeper & Survey Slider ─────── */}
      <section id="stories" className="w-full bg-white py-20 border-b border-[var(--border-hairline)] overflow-hidden">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-14 mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand)]">
              03 · Field Discovery · 120+ Local Sellers Interviewed
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)]">
              Why local-language voice wins across every Indian market.
            </h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Hover any card to pause · Real counter stories &amp; survey insights
          </p>
        </div>

        <div className="relative w-full overflow-hidden">
          <div className="animate-marquee gap-6 px-3">
            {[...SLIDER_CARDS, ...SLIDER_CARDS].map((card, i) => (
              <div
                key={`${card.sector}-${i}`}
                className="w-[330px] sm:w-[390px] shrink-0 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-base)] overflow-hidden flex flex-col"
              >
                <div className="relative h-52 w-full overflow-hidden">
                  <img
                    src={card.image}
                    alt={card.sector}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-3 left-3 rounded-full bg-white/95 backdrop-blur-sm px-3 py-1 text-[11px] font-semibold text-[var(--text-primary)] shadow-sm">
                    {card.sector}
                  </div>
                  <div className="absolute bottom-3 right-3 rounded-full bg-[var(--brand)] px-3 py-1 font-mono-nums text-xs font-bold text-white shadow-sm">
                    {card.stat} agree
                  </div>
                </div>
                <div className="p-5 space-y-2.5 flex-1 flex flex-col justify-between bg-white">
                  <p className="text-xs font-semibold text-[var(--text-primary)] leading-relaxed">
                    {card.insight}
                  </p>
                  <p className="text-[11px] italic text-[var(--text-secondary)] border-t border-[var(--border-hairline)] pt-2.5">
                    {card.quote}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── UNIFIED NARRATIVE 4: Deterministic Trust Pillars ────────────────── */}
      <section className="gsap-band w-full bg-[#F7F8F6] py-16 border-b border-[var(--border-hairline)]">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-14 grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="gsap-band-item space-y-2.5">
            <Mic className="h-5 w-5 text-[var(--brand)]" />
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              Bilingual Voice Engine
            </h3>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Understands natural Hinglish, Hindi numbers (&ldquo;paanch&rdquo;,
              &ldquo;das&rdquo;), and asks short clarifying questions when a product model
              is ambiguous.
            </p>
          </div>

          <div className="gsap-band-item space-y-2.5">
            <ShieldCheck className="h-5 w-5 text-[#16A34A]" />
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              100% Deterministic Pricing
            </h3>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              AI only extracts intent. Your database catalogue and backend calculate unit
              prices, 18% GST, and historical invoice totals safely.
            </p>
          </div>

          <div className="gsap-band-item space-y-2.5">
            <Wallet className="h-5 w-5 text-[#D97706]" />
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              Payments &amp; Udhaar Tracking
            </h3>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Track partial cash/UPI payments per invoice and see total billed vs.
              outstanding balances for every customer.
            </p>
          </div>
        </div>
      </section>

      {/* ── UNIFIED NARRATIVE 5: Two-Plan Pricing ───────────────────────────── */}
      <section id="pricing" className="gsap-band w-full bg-white py-20">
        <div className="mx-auto max-w-5xl px-6 lg:px-10 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand)]">
              04 · Simple Pricing · Less than ₹10/day
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)]">
              Start free at one counter. Scale to your whole shop.
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              A part-time billing clerk costs ₹12,000/month. Run up to 5 counters with
              voice AI for ₹299/month.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7 items-stretch">
            <div className="gsap-band-item rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-base)] p-8 flex flex-col justify-between space-y-7">
              <div className="space-y-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Free Counter
                </div>
                <div className="font-mono-nums text-4xl font-bold text-[var(--text-primary)]">
                  ₹0<span className="text-xs font-normal text-[var(--text-muted)]">/month forever</span>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  Built for solo shopkeepers &amp; mandi vendors starting digital billing.
                </p>
                <ul className="space-y-2.5 pt-2 text-xs text-[var(--text-primary)]">
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#16A34A] shrink-0" /> 1 shop counter &amp; 1 device
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#16A34A] shrink-0" /> Up to 30 Hindi/Hinglish voice invoices per month
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#16A34A] shrink-0" /> Automatic 18% GST &amp; PDF download
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#16A34A] shrink-0" /> Basic customer &amp; product list
                  </li>
                </ul>
              </div>
              <Link
                to="/login"
                className="block text-center rounded-full border border-[var(--border-strong)] bg-white py-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition"
              >
                Start Free Counter
              </Link>
            </div>

            <div className="gsap-band-item relative rounded-2xl border-2 border-[var(--brand)] bg-white p-8 shadow-[0_20px_50px_rgba(37,99,235,0.12)] flex flex-col justify-between space-y-7">
              <span className="absolute -top-3.5 left-8 rounded-full bg-[var(--brand)] px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                Multi-Counter Pro · Most Popular
              </span>
              <div className="space-y-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">
                  Multi-Counter Business
                </div>
                <div className="font-mono-nums text-4xl font-bold text-[var(--text-primary)]">
                  ₹299<span className="text-xs font-normal text-[var(--text-muted)]">/month</span>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  Everything in Free, plus multi-staff counters &amp; full udhaar recovery:
                </p>
                <ul className="space-y-2.5 pt-2 text-xs text-[var(--text-primary)]">
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[var(--brand)] shrink-0" /> <strong>Up to 5 staff counters</strong> synced live across phones
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[var(--brand)] shrink-0" /> <strong>Unlimited</strong> Hindi, Hinglish &amp; English voice invoices
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[var(--brand)] shrink-0" /> Full <strong>udhaar &amp; partial payment</strong> tracking (UPI / Cash)
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[var(--brand)] shrink-0" /> Priority Gemini voice latency (&lt; 12s end-to-end)
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[var(--brand)] shrink-0" /> Custom shop GSTIN header on PDFs &amp; 14-day free trial
                  </li>
                </ul>
              </div>
              <Link
                to="/login"
                className="block text-center rounded-full bg-[var(--brand)] py-3 text-xs font-semibold text-white hover:bg-[var(--brand-hover)] transition shadow-[0_8px_20px_rgba(37,99,235,0.25)]"
              >
                Try Multi-Counter Free for 14 Days
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER: Rounded Emerald CTA Card + Clean 3-Column Brand Bar ────── */}
      <footer className="w-full bg-[#F7F8F6] pt-6 pb-10 px-4 sm:px-6 lg:px-10 border-t border-[var(--border-hairline)]">
        <div className="mx-auto max-w-[1440px] space-y-10">
          {/* Large Rounded Full-Bleed CTA Card */}
          <div className="relative overflow-hidden rounded-[28px] bg-[#0B1D16] px-6 py-20 sm:py-24 text-center text-white">
            <img
              src="/images/shop-sabzi.jpg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 45%, rgba(16, 185, 129, 0.28) 0%, rgba(11, 29, 22, 0.88) 70%, #0B1D16 100%)',
              }}
            />

            <div className="relative z-10 mx-auto max-w-2xl space-y-6">
              <h2 className="font-editorial text-5xl sm:text-6xl lg:text-[68px] font-bold tracking-[-0.03em] leading-[0.98] text-white">
                Let&apos;s talk
                <br />
                hisaab.
              </h2>

              <p className="mx-auto max-w-sm text-[11px] font-semibold uppercase tracking-[0.14em] leading-relaxed text-white/80">
                Mandi counters, kirana stores, or multi-shop setups. Speak in your own language.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  to="/invoice"
                  className="rounded-full bg-white px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-[#0F766E] shadow-sm transition hover:bg-[#F0FDFA]"
                >
                  Try Voice Demo
                </Link>
                <Link
                  to="/login"
                  className="rounded-full border border-white/45 px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-white transition hover:bg-white/10"
                >
                  Open Workspace
                </Link>
              </div>
            </div>
          </div>

          {/* 3-Column Bottom Brand Bar */}
          <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-6 px-2 text-[11px] font-mono-nums uppercase tracking-[0.1em] text-[#0F766E]">
            <div className="space-y-1 text-center md:text-left">
              <div>Sadar Bazar, New Delhi</div>
              <div>Built for India, by India</div>
              <div className="pt-1 text-[#0B1D16] font-semibold">Bolo, Hisaab Karo</div>
            </div>

            <div className="flex flex-col items-center justify-center gap-1.5">
              <div className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight normal-case text-[#0B1D16]">
                BoloHisaab
              </div>
              <span className="text-[10px] tracking-[0.2em] text-[#0F766E]">
                VOICE-FIRST ACCOUNTING
              </span>
            </div>

            <div className="space-y-1 text-center md:text-right">
              <div>hello@bolohisaab.in</div>
              <div>Hindi · Hinglish · English</div>
              <div className="pt-1 text-[#0B1D16] font-semibold">63M+ Indian MSMEs</div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
