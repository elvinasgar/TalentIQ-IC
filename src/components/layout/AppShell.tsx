import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Briefcase,
  FileText,
  KanbanSquare,
  LayoutDashboard,
  Map,
  Menu,
  MessageSquare,
  ScanSearch,
  Settings,
  Sparkles,
  UserCircle,
  X,
} from 'lucide-react';
import { useStored } from '../../hooks/useStored';
import { repositories } from '../../services/repositories';
import { getAIStatus } from '../../services/ai/aiGateway';

export const NAV_ITEMS = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/cv', label: 'CV Studio', icon: FileText },
  { to: '/app/cv/analysis', label: 'CV Analysis', icon: ScanSearch },
  { to: '/app/jobs', label: 'Job Matching', icon: Briefcase },
  { to: '/app/roadmap', label: 'Career Roadmap', icon: Map },
  { to: '/app/interview', label: 'Interview Simulator', icon: MessageSquare },
  { to: '/app/portfolio', label: 'Career Portfolio', icon: UserCircle },
  { to: '/app/tracker', label: 'Application Tracker', icon: KanbanSquare },
  { to: '/app/settings', label: 'Settings', icon: Settings },
];

export function AppShell() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const profile = useStored(() => repositories.profile.get());
  const ai = getAIStatus();

  // Close the mobile drawer whenever the route changes.
  useEffect(() => setOpen(false), [location.pathname]);

  // Lock background scroll while the mobile drawer is open.
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2.5 px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
          <Sparkles className="h-4 w-4" aria-hidden />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold text-white">TalentIQ</p>
          <p className="text-[11px] text-navy-700 text-slate-400">by IndustrCons</p>
        </div>
      </div>

      <nav aria-label="Main navigation" className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-700 text-xs font-semibold text-white">
            {profile.fullName
              .split(' ')
              .map((p) => p[0])
              .slice(0, 2)
              .join('')}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">{profile.fullName}</p>
            <p className="truncate text-xs text-slate-400">{profile.currentRole}</p>
          </div>
        </div>
        <p className="mt-3 rounded-md bg-amber-400/10 px-2.5 py-1.5 text-[11px] leading-snug text-amber-200">
          {ai.mode === 'demo' ? 'Demo mode · local rules & demo content' : ai.label}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-navy-900 lg:block">{sidebar}</aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button className="absolute inset-0 bg-navy-950/60" aria-label="Close navigation" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85%] bg-navy-900 shadow-xl">
            <button className="absolute right-3 top-4 rounded-md p-1.5 text-slate-300 hover:bg-white/10" aria-label="Close menu" onClick={() => setOpen(false)}>
              <X className="h-5 w-5" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        {/* Top bar (mobile + desktop) */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/85 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button className="rounded-md p-2 text-navy-900 hover:bg-slate-100 lg:hidden" aria-label="Open navigation" onClick={() => setOpen(true)}>
            <Menu className="h-5 w-5" />
          </button>
          <p className="text-sm font-medium text-slate-500 lg:hidden">TalentIQ</p>
          <div className="ml-auto hidden text-xs text-slate-500 sm:block">
            Your data is stored in this browser only.
          </div>
        </header>

        <main id="main" className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
