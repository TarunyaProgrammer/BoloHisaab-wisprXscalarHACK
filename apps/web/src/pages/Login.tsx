import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, LogIn, Mail } from 'lucide-react';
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
    <div
      className="relative min-h-screen w-full flex flex-col justify-between overflow-hidden bg-[#E6F2FA]"
      style={{
        backgroundImage:
          'url("/images/login-sky-bg.jpg"), linear-gradient(180deg, #CFE8F9 0%, #EAF4FC 55%, #FFFFFF 100%)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Subtle concentric orbital rings matching reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <div className="h-[580px] w-[580px] rounded-full border border-white/45" />
        <div className="absolute h-[820px] w-[820px] rounded-full border border-white/30" />
      </div>

      {/* Top minimal brand link back to Landing */}
      <header className="relative z-10 px-6 py-5 flex items-center justify-between max-w-6xl mx-auto w-full">
        <Link to="/" className="hover:opacity-85 transition">
          <BrandLogo />
        </Link>
        <Link
          to="/"
          className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          ← Back to overview
        </Link>
      </header>

      {/* Centered Frosted Auth Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8">
        <div
          className="animate-fade-slide-up w-full max-w-[400px] rounded-2xl border border-white/80 p-7 shadow-[0_24px_60px_rgba(15,23,42,0.08)] backdrop-blur-md"
          style={{
            background:
              'linear-gradient(180deg, rgba(224, 242, 254, 0.92) 0%, rgba(255, 255, 255, 0.96) 38%, #FFFFFF 100%)',
          }}
        >
          {/* Top Icon Badge */}
          <div className="mx-auto mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-white bg-white shadow-[0_4px_14px_rgba(0,0,0,0.06)] text-[var(--text-primary)]">
            <LogIn className="h-5 w-5" />
          </div>

          <div className="text-center">
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
              Sign in with email
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Open your voice-first GST billing &amp; udhaar workspace in seconds.
            </p>
          </div>

          {/* Explicit Demo Mode Notice */}
          <div className="mt-4 rounded-[var(--radius-md)] border border-[var(--pastel-blue-bdr)] bg-[var(--pastel-blue-bg)]/80 px-3 py-2 text-center text-[11px] font-medium text-[var(--pastel-blue-text)]">
            Demo Phase: Any email &amp; any password is accepted.
          </div>

          <form onSubmit={handleLogin} className="mt-5 space-y-3">
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                aria-label="Email address"
                className="w-full rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[#F3F4F6] pl-10 pr-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand)] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (any)"
                aria-label="Password"
                className="w-full rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[#F3F4F6] pl-10 pr-10 py-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand)] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            <button
              type="submit"
              className="mt-2 w-full rounded-[var(--radius-md)] bg-[#18181B] py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#27272A] active:scale-[0.99]"
            >
              Get Started
            </button>
          </form>

          <div className="my-4 flex items-center gap-3 text-[11px] text-[var(--text-muted)]">
            <span className="h-px flex-1 bg-[var(--border-hairline)]" />
            <span>Or continue instantly</span>
            <span className="h-px flex-1 bg-[var(--border-hairline)]" />
          </div>

          <button
            type="button"
            onClick={handleQuickDemo}
            className="w-full rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-white py-2.5 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-base)] active:scale-[0.99]"
          >
            Enter Demo Workspace as Rajesh Gupta
          </button>
        </div>
      </main>

      <footer className="relative z-10 py-4 text-center text-[11px] text-[var(--text-secondary)]">
        BoloHisaab Demo Workspace · Synthetic shop data preloaded
      </footer>
    </div>
  );
}
