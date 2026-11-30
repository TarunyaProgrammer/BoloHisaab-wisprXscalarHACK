import { Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { Dashboard } from './pages/Dashboard';
import { VoiceInvoice } from './pages/VoiceInvoice';
import { InvoiceHistory } from './pages/InvoiceHistory';

export default function App() {
  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-[var(--radius-md)] px-3.5 py-2.5 text-sm font-medium transition ${
      isActive
        ? 'bg-[var(--bg-card)] text-[var(--brand)] border-l-2 border-[var(--brand)]'
        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card)]/60 hover:text-[var(--text-primary)]'
    }`;

  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-[var(--bg-base)] text-[var(--text-primary)]">
      <aside className="w-full md:w-60 shrink-0 border-b md:border-b-0 md:border-r border-white/10 bg-[var(--bg-elevated)] p-4 flex flex-col justify-between">
        <div>
          <div className="px-2 pb-4 border-b border-white/10">
            <div className="text-xl font-bold tracking-tight text-[var(--brand)]">
              BoloHisaab
            </div>
            <div className="mt-0.5 text-xs text-[var(--text-muted)]">
              🎙️ बोलो, Hisaab करो
            </div>
          </div>

          <nav className="mt-4 flex md:flex-col gap-1.5 overflow-x-auto">
            <NavLink to="/dashboard" className={navClass}>
              <span>📊</span>
              <span>Dashboard</span>
            </NavLink>
            <NavLink to="/invoice" className={navClass}>
              <span>🎤</span>
              <span>New Invoice</span>
            </NavLink>
            <NavLink to="/history" className={navClass}>
              <span>📋</span>
              <span>History</span>
            </NavLink>
          </nav>
        </div>

        <div className="hidden md:block pt-4 border-t border-white/10 text-[11px] text-[var(--text-muted)] px-2">
          Voice-first Hindi Invoicing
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
