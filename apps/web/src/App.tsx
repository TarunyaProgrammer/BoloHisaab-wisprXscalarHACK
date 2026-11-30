import { Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { Dashboard } from './pages/Dashboard';
import { VoiceInvoice } from './pages/VoiceInvoice';
import { InvoiceHistory } from './pages/InvoiceHistory';
import { BrandLogo } from './components/BrandLogo';
import { IconDashboard, IconHistory, IconMic } from './components/Icons';

export default function App() {
  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-[13px] font-medium transition-colors ${
      isActive
        ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)] font-semibold'
        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]/60 hover:text-[var(--text-primary)]'
    }`;

  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-[var(--bg-base)] text-[var(--text-primary)]">
      <aside className="w-full md:w-60 shrink-0 border-b md:border-b-0 md:border-r border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-5 flex flex-col justify-between">
        <div>
          <div className="px-2 pb-5">
            <BrandLogo />
            <p className="mt-1.5 text-[11px] text-[var(--text-muted)] tracking-wide">
              बोलो, Hisaab करो
            </p>
          </div>

          <nav className="mt-2 flex md:flex-col gap-1 overflow-x-auto">
            <NavLink to="/dashboard" className={navClass}>
              <IconDashboard className="h-4 w-4 shrink-0" />
              <span>Dashboard</span>
            </NavLink>
            <NavLink to="/invoice" className={navClass}>
              <IconMic className="h-4 w-4 shrink-0" />
              <span>Voice Invoice</span>
            </NavLink>
            <NavLink to="/history" className={navClass}>
              <IconHistory className="h-4 w-4 shrink-0" />
              <span>History</span>
            </NavLink>
          </nav>
        </div>

        <div className="hidden md:block pt-4 border-t border-[var(--border-hairline)] px-2">
          <div className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3 border border-[var(--border-hairline)]">
            <p className="text-[11px] font-semibold text-[var(--text-primary)]">
              Hindi &amp; Hinglish Ready
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-[var(--text-secondary)]">
              Speak naturally to draft GST invoices and export PDFs.
            </p>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/invoice" element={<VoiceInvoice />} />
          <Route path="/history" element={<InvoiceHistory />} />
        </Routes>
      </main>
    </div>
  );
}
