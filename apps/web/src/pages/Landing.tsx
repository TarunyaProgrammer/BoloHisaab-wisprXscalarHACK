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
  Store,
  TrendingUp,
  Wallet,
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const VOICE_SAMPLES = [
  {
    id: 'mandi',
    phrase: '“Ramesh ji ko paanch kilo pyaaz aur do kilo tamatar ka bill bana do”',
    tag: 'Sabzi Mandi Bill · 3.1s',
    result: 'Ramesh Ji · 5 kg Onion + 2 kg Tomato · ₹340 · PDF & UPI Ready',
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
        y: 24,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
      });

      gsap.from('.hero-phone-enter', {
        y: 26,
        scale: 0.96,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
      });

      gsap.utils.toArray<HTMLElement>('.gsap-band').forEach((band) => {
        const items = band.querySelectorAll('.gsap-band-item');
        if (items.length === 0) return;
        gsap.from(items, {
          y: 28,
          opacity: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: band,
            start: 'top 82%',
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
      duration: 1500,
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
      {/* ── BAND 1: Patriotic "Built for India, by India" Full-Bleed Hero ───── */}
      <section className="relative w-full overflow-hidden bg-[#081210] text-white rounded-b-[32px] lg:rounded-b-[44px]">
        {/* Atmospheric emerald + subtle saffron/blue glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 74% 42%, rgba(16, 185, 129, 0.20) 0%, rgba(251, 191, 36, 0.08) 38%, transparent 66%), radial-gradient(circle at 18% 20%, rgba(37, 99, 235, 0.14) 0%, transparent 50%)',
          }}
        />

        {/* Full-Width Top Navigation */}
        <header className="relative z-20 mx-auto max-w-[1440px] w-full px-6 lg:px-14 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5 select-none">
            <svg className="h-7 w-7 shrink-0" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <rect width="64" height="64" rx="14" fill="#FFFFFF" fillOpacity="0.12" />
              <rect x="14" y="13" width="24" height="34" rx="4" stroke="#FFFFFF" strokeWidth="2.5" />
              <path d="M20 22H32M20 29H28" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="44" cy="40" r="11.5" fill="#4ADE80" stroke="#081210" strokeWidth="3" />
              <path d="M40 40V40.01M44 36V44M48 38.5V41.5" stroke="#081210" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
            <span className="font-editorial text-xl font-bold tracking-tight text-white">
              BoloHisaab
            </span>
          </div>

          <nav className="flex items-center gap-6 text-xs font-medium text-white/75">
            <a href="#mandi-bridge" className="hidden md:inline hover:text-white transition">
              Sabzi to Hi-Fi
            </a>
            <a href="#survey" className="hidden md:inline hover:text-white transition">
              Voices of India
            </a>
            <a href="#stories" className="hidden md:inline hover:text-white transition">
              Shopkeepers
            </a>
            <a href="#pricing" className="hidden md:inline hover:text-white transition">
              Pricing
            </a>
            <Link
              to="/login"
              className="rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#111111] transition hover:bg-[#E9D5FF]"
            >
              View Demo
            </Link>
          </nav>
        </header>

        {/* Hero Split: Left Copy & KPIs | Right Glowing Dotted India Map */}
        <div className="relative z-10 mx-auto max-w-[1440px] w-full px-6 lg:px-14 pt-6 pb-14 lg:pb-20 grid grid-cols-1 lg:grid-cols-12 items-center gap-12">
          <div className="lg:col-span-6 space-y-6">
            {/* Subtle Tricolour Built for India Pill */}
            <div className="hero-stagger inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/10 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-semibold text-white">
              <span className="inline-flex h-2 w-5 overflow-hidden rounded-sm">
                <span className="flex-1 bg-[#FF9933]" />
                <span className="flex-1 bg-white" />
                <span className="flex-1 bg-[#138808]" />
              </span>
              <span>Built for India, by India · Voice-First Accounting</span>
            </div>

            <h1 className="hero-stagger font-editorial text-3xl sm:text-4xl xl:text-[48px] font-bold tracking-[-0.03em] leading-[1.08] text-white">
              India has a billion voices.{' '}
              <span className="block text-[#D8B4FE]">Hisaab built for them.</span>
            </h1>

            <p className="hero-stagger max-w-xl text-base leading-relaxed text-white/75">
              Connecting every sabzi mandi stall, kirana counter, and hardware store across
              Bharat to hi-fi digital finance. Speak naturally in Hindi or Hinglish —
              generate GST invoices, PDFs, and track every rupee of{' '}
              <span className="text-white font-medium">udhaar</span> in seconds.
            </p>

            <div className="hero-stagger flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-[#E9D5FF] px-6 py-3.5 text-xs font-semibold text-[#111111] transition hover:bg-white"
              >
                <span>Go to workspace</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/invoice"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3.5 text-xs font-semibold text-white transition hover:bg-white/15"
              >
                <Mic className="h-4 w-4 text-[#4ADE80]" />
                <span>Try Voice Assistant</span>
              </Link>
            </div>

            {/* 3 Animated Hero Metrics */}
            <div className="hero-stagger grid grid-cols-3 gap-6 border-t border-white/10 pt-7">
              <div>
                <div className="flex items-center gap-1.5 text-[11px] text-white/55 mb-1">
                  <Store className="h-3.5 w-3.5 text-[#FBBF24]" />
                  <span>BHARAT MSMEs</span>
                </div>
                <div id="stat-msme" className="font-mono-nums text-2xl sm:text-3xl font-bold text-white">
                  63M+
                </div>
                <div className="text-[11px] text-white/65">Local shops ready</div>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-[11px] text-white/55 mb-1">
                  <FileText className="h-3.5 w-3.5 text-[#4ADE80]" />
                  <span>VOICE TO PDF</span>
                </div>
                <div id="stat-secs" className="font-mono-nums text-2xl sm:text-3xl font-bold text-white">
                  &lt; 12s
                </div>
                <div className="text-[11px] text-white/65">Instant GST invoice</div>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-[11px] text-white/55 mb-1">
                  <TrendingUp className="h-3.5 w-3.5 text-[#D8B4FE]" />
                  <span>TIME SAVED</span>
                </div>
                <div id="stat-saved" className="font-mono-nums text-2xl sm:text-3xl font-bold text-white">
                  90 min
                </div>
                <div className="text-[11px] text-white/65">Daily per counter</div>
              </div>
            </div>
          </div>

          {/* Right: Accurate Dotted Map of India with Anchored City Pins */}
          <div className="lg:col-span-6 relative flex items-center justify-center min-h-[400px] lg:min-h-[470px]">
            <div className="hero-phone-enter relative w-full max-w-[420px]">
              <svg
                viewBox="0 0 400 440"
                className="w-full h-auto"
                aria-label="Dotted map of India connecting local voices"
              >
                <defs>
                  <pattern
                    id="hero-india-dots"
                    x="0"
                    y="0"
                    width="7"
                    height="7"
                    patternUnits="userSpaceOnUse"
                  >
                    <circle cx="2.5" cy="2.5" r="1.25" fill="#34D399" fillOpacity="0.52" />
                  </pattern>
                  <radialGradient id="india-glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#10B981" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                  </radialGradient>
                </defs>

                <circle cx="200" cy="220" r="190" fill="url(#india-glow)" />

                {/* Detailed recognizable silhouette of India */}
                <path
                  d="M150,24 L168,18 L184,26 L196,22 L208,32 L198,48 L192,64 L206,78 L212,96 L232,110 L256,120 L282,126 L300,122 L314,114 L328,118 L342,108 L356,116 L354,132 L342,146 L336,162 L322,172 L314,158 L302,152 L292,164 L282,152 L268,158 L266,180 L252,198 L244,218 L226,238 L210,256 L194,274 L182,302 L176,332 L166,364 L152,396 L142,410 L132,394 L122,364 L112,332 L104,296 L96,262 L88,232 L72,218 L52,206 L44,190 L58,176 L46,162 L62,152 L82,154 L94,136 L106,118 L108,98 L122,82 L130,62 L134,42 Z"
                  fill="url(#hero-india-dots)"
                  stroke="#34D399"
                  strokeOpacity="0.32"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />

                {/* Golden city nodes across India */}
                {[
                  [138, 86],   // Amritsar
                  [156, 114],  // Delhi
                  [128, 134],  // Jaipur
                  [92, 184],   // Surat / Ahmedabad
                  [104, 224],  // Mumbai
                  [150, 206],  // Indore / Bhopal
                  [228, 176],  // Kolkata
                  [164, 258],  // Hyderabad
                  [142, 316],  // Bengaluru
                  [174, 326],  // Chennai
                  [134, 366],  // Kochi
                ].map(([cx, cy], idx) => (
                  <g key={idx}>
                    <circle cx={cx} cy={cy} r="7" fill="#FBBF24" fillOpacity="0.22" />
                    <circle cx={cx} cy={cy} r="2.6" fill="#FDE68A" />
                  </g>
                ))}
              </svg>

              {/* Anchored Greeting Pin: Amritsar */}
              <div className="absolute top-[11%] left-[12%] rounded-xl bg-white px-3 py-1.5 text-center shadow-xl">
                <div className="text-xs font-bold text-[#111111]">ਸਤ ਸ੍ਰੀ ਅਕਾਲ</div>
                <div className="text-[8px] font-semibold tracking-wider text-[#64748B]">
                  AMRITSAR · PUNJABI
                </div>
              </div>

              {/* Anchored Greeting Pin: Delhi */}
              <div className="absolute top-[22%] left-[44%] rounded-xl bg-white px-3 py-1.5 text-center shadow-xl">
                <div className="text-xs font-bold text-[#111111]">नमस्ते</div>
                <div className="text-[8px] font-semibold tracking-wider text-[#64748B]">
                  DELHI · HINDI
                </div>
              </div>

              {/* Anchored Greeting Pin: Bengaluru */}
              <div className="absolute bottom-[16%] left-[21%] rounded-xl bg-white px-3 py-1.5 text-center shadow-xl">
                <div className="text-xs font-bold text-[#111111]">ನಮಸ್ಕಾರ</div>
                <div className="text-[8px] font-semibold tracking-wider text-[#64748B]">
                  BENGALURU · KANNADA
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── BAND 2: Full-Bleed Dark Interactive Voice Simulator ─────────────── */}
      <section className="w-full bg-[#0B1120] text-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-14 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#60A5FA]">
                Interactive Voice Engine
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl text-white mt-1">
                Tap a real dukaan command to see how fast it works
              </h2>
            </div>

            <div className="flex items-center gap-1.5 h-8 px-3.5 rounded-full bg-white/10 border border-white/15">
              {[0, 1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className="anime-eq-bar w-1 h-4 rounded-full bg-[#60A5FA] origin-center"
                />
              ))}
              <span className="ml-2 text-[11px] font-medium text-white/80">
                hi-IN Live
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {VOICE_SAMPLES.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSample(idx)}
                className={`rounded-2xl border p-5 text-left transition ${
                  activeSample === idx
                    ? 'border-[#3B82F6] bg-white/10 shadow-[0_0_0_1px_rgba(59,130,246,0.4)]'
                    : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
                }`}
              >
                <div className="text-[11px] font-semibold text-[#60A5FA]">
                  {item.tag}
                </div>
                <p className="mt-2 text-sm font-medium text-white/95 leading-relaxed">
                  {item.phrase}
                </p>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
            <div className="text-sm text-[#4ADE80]">
              <span className="font-semibold">Instant Output: </span>
              <span className="font-mono-nums text-white">{sample.result}</span>
            </div>
            <Link
              to="/invoice"
              className="inline-flex items-center gap-2 rounded-full bg-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition"
            >
              <span>Speak this yourself</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── BAND 3: Full-Bleed Sabzi Mandi -> Hi-Fi Continuous Split ────────── */}
      <section
        id="mandi-bridge"
        className="gsap-band w-full bg-gradient-to-b from-[#F8FAFC] to-[#FFFFFF] border-b border-[var(--border-hairline)]"
      >
        <div className="mx-auto max-w-[1440px] grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Full-height documentary photograph on the left */}
          <div className="gsap-band-item lg:col-span-6 relative min-h-[380px] lg:min-h-[540px]">
            <img
              src="/images/shop-sabzi.jpg"
              alt="Indian sabzi mandi vendor using BoloHisaab on smartphone"
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent flex items-end p-8 lg:p-12"
            >
              <div className="text-white space-y-1.5 max-w-md">
                <span className="inline-block rounded-full bg-white/20 backdrop-blur-md px-3 py-0.5 text-[11px] font-semibold">
                  01 · MANDI REALITY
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

          {/* Connected Hi-Fi Transformation on the right */}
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

      {/* ── BAND 4: Automatic Moving Photo + Voice Survey Slider ─────────────── */}
      <section id="survey" className="w-full bg-[#EFF6FF] py-16 lg:py-20 overflow-hidden">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-14 mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand)]">
              Field Discovery · 120+ Local Sellers Interviewed
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)]">
              Why local-language voice wins across every Indian market.
            </h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Hover any card to pause · Real counter stories &amp; survey insights
          </p>
        </div>

        {/* Seamless infinite auto-moving slider */}
        <div className="relative w-full overflow-hidden">
          <div className="animate-marquee gap-6 px-3">
            {[...SLIDER_CARDS, ...SLIDER_CARDS].map((card, i) => (
              <div
                key={`${card.sector}-${i}`}
                className="w-[330px] sm:w-[390px] shrink-0 rounded-2xl border border-[var(--border-hairline)] bg-white overflow-hidden shadow-[0_10px_30px_rgba(15,23,42,0.06)] flex flex-col"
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
                <div className="p-5 space-y-2.5 flex-1 flex flex-col justify-between">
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

      {/* ── BAND 5: Full-Width Shopkeeper Stories (No Boxed Cards) ──────────── */}
      <section id="stories" className="gsap-band w-full border-b border-[var(--border-hairline)] bg-white">
        <div className="mx-auto max-w-[1440px] grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[var(--border-hairline)]">
          <div className="gsap-band-item grid grid-cols-1 sm:grid-cols-5 items-stretch">
            <img
              src="/images/shop-electrical.jpg"
              alt="Indian electrical and hardware store owner"
              className="sm:col-span-2 h-64 sm:h-full w-full object-cover"
            />
            <div className="sm:col-span-3 p-8 lg:p-10 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand)]">
                  Hardware &amp; Electricals
                </span>
                <h3 className="mt-2 font-editorial text-2xl text-[var(--text-primary)]">
                  “My staff bills 3× faster during evening rush.”
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Instead of hunting through 400 fan &amp; switch SKUs, Rajesh speaks the
                  order aloud. Prices come straight from the catalogue — zero undercharging.
                </p>
              </div>
              <div className="text-[11px] font-medium text-[var(--text-muted)]">
                Gupta Electricals · Sadar Bazar, New Delhi
              </div>
            </div>
          </div>

          <div className="gsap-band-item grid grid-cols-1 sm:grid-cols-5 items-stretch">
            <img
              src="/images/shop-kirana.jpg"
              alt="Indian neighbourhood provision store owner"
              className="sm:col-span-2 h-64 sm:h-full w-full object-cover"
            />
            <div className="sm:col-span-3 p-8 lg:p-10 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#D97706]">
                  Kirana &amp; General Trade
                </span>
                <h3 className="mt-2 font-editorial text-2xl text-[var(--text-primary)]">
                  “Zero forgotten udhaar at the end of the month.”
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Every partial UPI or cash payment is linked directly to the customer&apos;s
                  invoice ledger, so outstanding dues are visible in one glance.
                </p>
              </div>
              <div className="text-[11px] font-medium text-[var(--text-muted)]">
                Anand Provision Store · Indore, Madhya Pradesh
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── BAND 6: Why Deterministic AI Matters ────────────────────────────── */}
      <section className="gsap-band w-full bg-[#F8FAFC] py-16 lg:py-20 border-b border-[var(--border-hairline)]">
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

      {/* ── BAND 7: Two-Plan Pricing (Free Counter vs ₹299 Multi-Counter) ───── */}
      <section id="pricing" className="gsap-band w-full bg-white py-20">
        <div className="mx-auto max-w-5xl px-6 lg:px-10 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand)]">
              Simple Pricing · Less than ₹10/day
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
            {/* Plan 1: Free Version */}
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

            {/* Plan 2: ₹299 Multi-Counter Pro */}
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

      {/* ── BAND 8: Clean Patriotic Footer with Illustrated India Lineup ────── */}
      <footer className="w-full bg-[#081210] text-white pt-14 pb-0 border-t border-white/10 overflow-hidden">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-14 flex flex-wrap items-center justify-between gap-6 pb-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2.5">
              <span className="font-editorial text-xl font-bold tracking-tight text-white">
                BoloHisaab
              </span>
              <span className="text-xs text-white/50">· Built for India, by India</span>
            </div>
            <p className="text-xs text-white/65 max-w-md">
              Empowering 63M+ sabzi vendors, kirana stores, and local retailers with voice-first GST &amp; udhaar accounting.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/invoice"
              className="rounded-xl border border-white/20 px-5 py-3 text-xs font-semibold text-white transition hover:bg-white/10"
            >
              Try Voice Assistant
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-[#E9D5FF] px-6 py-3 text-xs font-semibold text-[#111111] transition hover:bg-white"
            >
              <span>Go to workspace</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Illustrated Indian Voices Strip */}
        <div className="mx-auto max-w-[1280px] px-4 flex justify-center">
          <img
            src="/images/footer-india-people.png"
            alt="Diverse Indian shopkeepers and citizens"
            className="w-full max-w-5xl h-auto object-contain select-none"
          />
        </div>
      </footer>
    </div>
  );
}
