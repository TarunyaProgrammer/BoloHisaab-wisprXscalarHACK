import { useEffect, useState } from 'react';
import { Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { Dashboard } from './pages/Dashboard';
import { VoiceInvoice } from './pages/VoiceInvoice';
import { InvoiceHistory } from './pages/InvoiceHistory';
import { Customers } from './pages/Customers';
import { Payments } from './pages/Payments';
import { Products } from './pages/Products';
import { Settings } from './pages/Settings';
import { BrandLogo } from './components/BrandLogo';
import { ToastProvider } from './components/Toast';
import {
  IconDashboard,
  IconHistory,
  IconMic,
  IconPackage,
  IconSettings,
  IconUsers,
  IconWallet,
} from './components/Icons';

export default function App() {
  const [micAvailable, setMicAvailable] = useState(false);

  useEffect(() => {
    const supported =
      typeof window !== 'undefined' &&
      ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
    setMicAvailable(supported);
  }, []);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center justify-between gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-[13px] font-medium transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)] font-semibold'
        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]/60 hover:text-[var(--text-primary)]'
    }`;

  return (
    <ToastProvider>
      <div className="flex min-h-screen flex-col md:flex-row bg-[var(--bg-base)] text-[var(--text-primary)]">
        <aside className="w-full md:w-60 shrink-0 border-b md:border-b-0 md:border-r border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-5 flex flex-col justify-between">
          <div>
            <div className="px-2 pb-5">
              <BrandLogo />
              <p className="mt-1.5 text-[11px] text-[var(--text-muted)] tracking-wide">
                बोलो, Hisaab करो
              </p>
            </div>

            <nav className="mt-1 flex md:flex-col gap-1 overflow-x-auto">
              <NavLink to="/dashboard" className={navClass}>
                <span className="flex items-center gap-2.5">
                  <IconDashboard className="h-4 w-4 shrink-0" />
                  <span>Dashboard</span>
                </span>
              </NavLink>

              <NavLink to="/invoice" className={navClass}>
                <span className="flex items-center gap-2.5">
                  <IconMic className="h-4 w-4 shrink-0 text-[var(--brand)]" />
                  <span>Voice Assistant</span>
                </span>
                <span className="hidden md:inline-flex rounded-full bg-[var(--pastel-blue-bg)] border border-[var(--pastel-blue-bdr)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--pastel-blue-text)]">
                  Primary
                </span>
              </NavLink>

              <NavLink to="/history" className={navClass}>
                <span className="flex items-center gap-2.5">
                  <IconHistory className="h-4 w-4 shrink-0" />
                  <span>Invoices</span>
                </span>
              </NavLink>

              <NavLink to="/customers" className={navClass}>
                <span className="flex items-center gap-2.5">
                  <IconUsers className="h-4 w-4 shrink-0" />
                  <span>Customers</span>
                </span>
              </NavLink>

              <NavLink to="/payments" className={navClass}>
                <span className="flex items-center gap-2.5">
                  <IconWallet className="h-4 w-4 shrink-0" />
                  <span>Payments</span>
                </span>
              </NavLink>

              <NavLink to="/products" className={navClass}>
                <span className="flex items-center gap-2.5">
                  <IconPackage className="h-4 w-4 shrink-0" />
                  <span>Products</span>
                </span>
              </NavLink>

              <NavLink to="/settings" className={navClass}>
                <span className="flex items-center gap-2.5">
                  <IconSettings className="h-4 w-4 shrink-0" />
                  <span>Settings</span>
                </span>
              </NavLink>
            </nav>
          </div>

          <div className="hidden md:block pt-4 border-t border-[var(--border-hairline)] px-2">
            <div className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3 border border-[var(--border-hairline)] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[var(--text-primary)]">
                  Voice Status
                </span>
                <span
                  className={`h-2 w-2 rounded-full ${
                    micAvailable ? 'bg-[#16A34A]' : 'bg-[#D97706]'
                  }`}
                />
              </div>
              <p className="text-[11px] leading-snug text-[var(--text-secondary)]">
                {micAvailable
                  ? 'Hindi · Hinglish speech ready'
                  : 'Text fallback active (mic unsupported)'}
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
            <Route path="/customers" element={<Customers />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/products" element={<Products />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </ToastProvider>
  );
}
