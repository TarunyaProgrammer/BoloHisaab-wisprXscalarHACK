import { useEffect, useState } from 'react';
import {
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom';
import { LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Dashboard } from './pages/Dashboard';
import { VoiceInvoice } from './pages/VoiceInvoice';
import { InvoiceHistory } from './pages/InvoiceHistory';
import { Customers } from './pages/Customers';
import { Payments } from './pages/Payments';
import { Products } from './pages/Products';
import { Settings } from './pages/Settings';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { ToastProvider } from './components/Toast';
import {
  clearDemoUser,
  DEFAULT_DEMO_USER,
  getDemoUser,
} from './lib/auth';
import {
  IconDashboard,
  IconHistory,
  IconMic,
  IconPackage,
  IconSettings,
  IconUsers,
  IconWallet,
} from './components/Icons';

function WorkspaceLayout() {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [micAvailable, setMicAvailable] = useState(false);

  const user = getDemoUser() ?? DEFAULT_DEMO_USER;
  const initials = user.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  useEffect(() => {
    const supported =
      typeof window !== 'undefined' &&
      ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
    setMicAvailable(supported);
  }, []);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center ${
      collapsed ? 'md:justify-center md:px-2' : 'justify-between px-3'
    } gap-2.5 rounded-[var(--radius-sm)] py-2 text-[13px] font-medium transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)] font-semibold'
        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]/60 hover:text-[var(--text-primary)]'
    }`;

  const handleSignOut = () => {
    clearDemoUser();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-[var(--bg-base)] text-[var(--text-primary)]">
      <aside
        className={`w-full ${
          collapsed ? 'md:w-[70px]' : 'md:w-60'
        } shrink-0 border-b md:border-b-0 md:border-r border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-4 flex flex-col justify-between transition-all duration-200`}
      >
        <div>
          {/* User Account Header (instead of product logo) + Collapse Toggle */}
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border-hairline)] px-1">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                title={`${user.name} (${user.businessName})`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--ink-solid)] text-[11px] font-semibold text-white"
              >
                {initials || 'RG'}
              </div>
              {!collapsed && (
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-[var(--text-primary)]">
                    {user.name}
                  </div>
                  <div className="truncate text-[11px] text-[var(--text-muted)]">
                    {user.businessName}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden md:flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Main Workspace Nav */}
          <nav className="mt-3 flex md:flex-col gap-1 overflow-x-auto">
            <NavLink to="/dashboard" className={navClass} title="Dashboard">
              <span className="flex items-center gap-2.5">
                <IconDashboard className="h-4 w-4 shrink-0" />
                {!collapsed && <span>Dashboard</span>}
              </span>
            </NavLink>

            <NavLink to="/invoice" className={navClass} title="Voice Assistant">
              <span className="flex items-center gap-2.5">
                <IconMic className="h-4 w-4 shrink-0 text-[var(--brand)]" />
                {!collapsed && <span>Voice Assistant</span>}
              </span>
              {!collapsed && (
                <span className="hidden md:inline-flex rounded-full bg-[var(--pastel-blue-bg)] border border-[var(--pastel-blue-bdr)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--pastel-blue-text)]">
                  Primary
                </span>
              )}
            </NavLink>

            <NavLink to="/history" className={navClass} title="Invoices">
              <span className="flex items-center gap-2.5">
                <IconHistory className="h-4 w-4 shrink-0" />
                {!collapsed && <span>Invoices</span>}
              </span>
            </NavLink>

            <NavLink to="/customers" className={navClass} title="Customers">
              <span className="flex items-center gap-2.5">
                <IconUsers className="h-4 w-4 shrink-0" />
                {!collapsed && <span>Customers</span>}
              </span>
            </NavLink>

            <NavLink to="/payments" className={navClass} title="Payments">
              <span className="flex items-center gap-2.5">
                <IconWallet className="h-4 w-4 shrink-0" />
                {!collapsed && <span>Payments</span>}
              </span>
            </NavLink>

            <NavLink to="/products" className={navClass} title="Products">
              <span className="flex items-center gap-2.5">
                <IconPackage className="h-4 w-4 shrink-0" />
                {!collapsed && <span>Products</span>}
              </span>
            </NavLink>
          </nav>
        </div>

        {/* Bottom Section: Settings + Voice Status + Sign Out */}
        <div className="hidden md:flex flex-col gap-2 pt-3 border-t border-[var(--border-hairline)]">
          <NavLink to="/settings" className={navClass} title="Settings">
            <span className="flex items-center gap-2.5">
              <IconSettings className="h-4 w-4 shrink-0" />
              {!collapsed && <span>Settings</span>}
            </span>
          </NavLink>

          {!collapsed && (
            <div className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-2.5 border border-[var(--border-hairline)] space-y-1">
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
                {micAvailable ? 'Hindi · Hinglish ready' : 'Text fallback active'}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={handleSignOut}
            title="Sign out"
            className={`flex items-center ${
              collapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
            } rounded-[var(--radius-sm)] py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:bg-[var(--pastel-red-bg)] hover:text-[var(--pastel-red-text)]`}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />

        <Route element={<WorkspaceLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/invoice" element={<VoiceInvoice />} />
          <Route path="/history" element={<InvoiceHistory />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/payments" element={<Payments />} />
          <Route path="/products" element={<Products />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ToastProvider>
  );
}
