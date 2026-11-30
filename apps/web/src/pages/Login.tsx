import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { DEFAULT_DEMO_USER, setDemoUser } from '../lib/auth';
import { BrandLogo } from '../components/BrandLogo';

export function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('rajesh@bolohisaab.in');
  const [password, setPassword] = useState('demo1234');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim() || DEFAULT_DEMO_USER.email;
    const rawName = cleanEmail.split('@')[0] || 'Rajesh Gupta';
    const displayName = rawName
      .replace(/[._-]/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

    setDemoUser({
      name: displayName,
      email: cleanEmail,
      businessName: DEFAULT_DEMO_USER.businessName,
    });
    navigate('/dashboard');
  };

  const handleQuickDemo = () => {
    setDemoUser(DEFAULT_DEMO_USER);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-[var(--bg-base)] text-[var(--text-primary)]">
      {/* Left: Bharat Sabzi Mandi & Affordable Agent Mission Panel */}
      <div className="relative lg:col-span-6 hidden lg:flex flex-col justify-between overflow-hidden bg-[#0B1D16] text-white p-12">
        <img
          src="/images/shop-sabzi.jpg"
          alt="Indian sabzi mandi vendor using BoloHisaab"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,29,22,0.88) 0%, rgba(11,29,22,0.65) 50%, rgba(11,29,22,0.95) 100%)',
          }}
        />

        <div className="relative z-10 flex items-center justify-between">
          <Link to="/">
            <BrandLogo dark />
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-white/90">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            Built for Bharat
          </span>
        </div>

        <div className="relative z-10 max-w-lg space-y-5 my-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#A7F3D0]">
            Affordable Voice Agents · Less than ₹10/day
          </div>
          <h2 className="font-editorial text-4xl leading-[1.1] text-white">
            Giving every mandi vendor &amp; local shopkeeper their own digital munshi.
          </h2>
          <p className="text-sm leading-relaxed text-white/75">
            No English forms. No expensive billing software. Speak in Hindi or Hinglish
            to generate GST invoices, track udhaar, and build formal business records.
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-6 text-xs">
          <div>
            <div className="font-mono-nums text-lg font-bold text-white">63M+</div>
            <div className="text-white/65">Indian MSMEs</div>
          </div>
          <div>
            <div className="font-mono-nums text-lg font-bold text-[#34D399]">₹0</div>
            <div className="text-white/65">To start today</div>
          </div>
          <div>
            <div className="font-mono-nums text-lg font-bold text-white">&lt; 12s</div>
            <div className="text-white/65">Voice to PDF</div>
          </div>
        </div>
      </div>

      {/* Right: Clean, Grounded Sign-In Form */}
      <div className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-12 bg-[var(--bg-base)]">
        <header className="flex items-center justify-between lg:justify-end">
          <Link to="/" className="lg:hidden">
            <BrandLogo />
          </Link>
          <Link
            to="/"
            className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition"
          >
            ← Back to home
          </Link>
        </header>

        <main className="my-auto mx-auto w-full max-w-[400px] py-8">
          <div className="editorial-card p-7 sm:p-8 space-y-5 animate-fade-slide-up">
            <div>
              <h1 className="font-editorial text-2xl text-[var(--text-primary)]">
                Sign in to your counter
              </h1>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Access your voice-first billing, customer udhaar, and PDF ledger.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--pastel-green-bdr)] bg-[var(--pastel-green-bg)] px-3.5 py-2.5 text-[11px] font-medium text-[var(--pastel-green-text)]">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Demo Phase: Any email &amp; any password is accepted.</span>
            </div>

            <form onSubmit={handleLogin} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-semibold text-[var(--text-primary)] mb-1">
                  Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="rajesh@bolohisaab.in"
                    className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] pl-10 pr-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--brand)] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[var(--text-primary)] mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Any password"
                    className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] pl-10 pr-10 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--brand)] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--ink-solid)] py-2.5 text-xs font-semibold text-white transition hover:bg-[var(--ink-hover)] active:scale-[0.99]"
              >
                <span>Enter Workspace</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>

            <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)]">
              <span className="h-px flex-1 bg-[var(--border-hairline)]" />
              <span>or</span>
              <span className="h-px flex-1 bg-[var(--border-hairline)]" />
            </div>

            <button
              type="button"
              onClick={handleQuickDemo}
              className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-white py-2.5 text-xs font-semibold text-[var(--brand)] transition hover:bg-[var(--brand-tint)]"
            >
              Continue as Rajesh Gupta (Demo Shop)
            </button>
          </div>
        </main>

        <footer className="text-center text-[11px] text-[var(--text-muted)]">
          Preloaded with synthetic shop records · Built for India, by India
        </footer>
      </div>
    </div>
  );
}
