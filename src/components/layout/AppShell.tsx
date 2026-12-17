import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Briefcase,
  FileText,
  Globe,
  KanbanSquare,
  LayoutDashboard,
  Map,
  Mail,
  Menu,
  MessageSquare,
  PenLine,
  ScanSearch,
  Search,
  Settings,
  Target,
  TrendingUp,
  UserCircle,
  X,
  Bell,
} from 'lucide-react';
import { useStored } from '../../hooks/useStored';
import { repositories } from '../../services/repositories';
import { getAIStatus } from '../../services/ai/aiGateway';
import { LanguageSwitch, useCopy } from '../../i18n/useLanguage';
import { Logo } from './Logo';

const EN_COPY = {
  nav: 'Main navigation',
  open: 'Open navigation',
  close: 'Close navigation',
  closeMenu: 'Close menu',
  dialog: 'Navigation',
  demo: 'Demo mode · local rules & demo content',
  topNote: 'Your data is stored in this browser only.',
  groups: { main: '', cv: 'CV', jobs: 'Job search', growth: 'Career growth', account: 'Account' },
  items: {
    dashboard: 'Dashboard',
    cvStudio: 'CV Studio',
    cvAnalysis: 'CV analysis',
    letter: 'Motivation letter',
    portfolio: 'Career portfolio',
    vacancies: 'Vacancies',
    jobs: 'Job matching',
    tracker: 'Application tracker',
    followup: 'Follow-up assistant',
    email: 'Email & Gmail',
    skills: 'Skill gap',
    roadmap: 'Career roadmap',
    interview: 'Interview simulator',
    profiles: 'LinkedIn & GitHub',
    analytics: 'Statistics',
    settings: 'Settings',
  },
};

const AZ_COPY: typeof EN_COPY = {
  nav: 'Əsas naviqasiya',
  open: 'Menyunu aç',
  close: 'Menyunu bağla',
  closeMenu: 'Menyunu bağla',
  dialog: 'Naviqasiya',
  demo: 'Demo rejimi · yerli qaydalar və nümunə məzmun',
  topNote: 'Məlumatlarınız yalnız bu brauzerdə saxlanılır.',
  groups: { main: '', cv: 'CV', jobs: 'İş axtarışı', growth: 'Karyera inkişafı', account: 'Hesab' },
  items: {
    dashboard: 'Ana səhifə',
    cvStudio: 'CV Studio',
    cvAnalysis: 'CV analizi',
    letter: 'Motivasiya məktubu',
    portfolio: 'Karyera portfeli',
    vacancies: 'Vakansiyalar',
    jobs: 'Vakansiya uyğunluğu',
    tracker: 'Müraciət izləyici',
    followup: 'Geri əlaqə köməkçisi',
    email: 'E-poçt və Gmail',
    skills: 'Bacarıq boşluğu',
    roadmap: 'Karyera planı',
    interview: 'Müsahibə simulyatoru',
    profiles: 'LinkedIn və GitHub',
    analytics: 'Statistika',
    settings: 'Parametrlər',
  },
};

const COPY = { en: EN_COPY, az: AZ_COPY };

type ItemKey = keyof typeof EN_COPY.items;

const NAV_GROUPS: { group: 'main' | 'cv' | 'jobs' | 'growth' | 'account'; items: { to: string; key: ItemKey; icon: typeof Map; end?: boolean }[] }[] = [
  { group: 'main', items: [{ to: '/app', key: 'dashboard', icon: LayoutDashboard, end: true }] },
  {
    group: 'cv',
    items: [
      { to: '/app/cv', key: 'cvStudio', icon: FileText },
      { to: '/app/cv/analysis', key: 'cvAnalysis', icon: ScanSearch },
      { to: '/app/letter', key: 'letter', icon: PenLine },
      { to: '/app/portfolio', key: 'portfolio', icon: UserCircle },
    ],
  },
  {
    group: 'jobs',
    items: [
      { to: '/app/vacancies', key: 'vacancies', icon: Search },
      { to: '/app/jobs', key: 'jobs', icon: Briefcase },
      { to: '/app/tracker', key: 'tracker', icon: KanbanSquare },
      { to: '/app/followup', key: 'followup', icon: Bell },
      { to: '/app/email', key: 'email', icon: Mail },
    ],
  },
  {
    group: 'growth',
    items: [
      { to: '/app/skills', key: 'skills', icon: Target },
      { to: '/app/roadmap', key: 'roadmap', icon: Map },
      { to: '/app/interview', key: 'interview', icon: MessageSquare },
      { to: '/app/profiles', key: 'profiles', icon: Globe },
      { to: '/app/analytics', key: 'analytics', icon: TrendingUp },
    ],
  },
  { group: 'account', items: [{ to: '/app/settings', key: 'settings', icon: Settings }] },
];

export function AppShell() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const profile = useStored(() => repositories.profile.get());
  const ai = getAIStatus();
  const t = useCopy(COPY);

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
      <div className="px-4 pb-2 pt-4">
        <Logo onDark className="h-16" />
      </div>

      <nav aria-label={t.nav} className="flex-1 overflow-y-auto px-3 py-2">
        {NAV_GROUPS.map(({ group, items }) => (
          <div key={group} className="mb-3">
            {t.groups[group] && (
              <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">{t.groups[group]}</p>
            )}
            <div className="space-y-0.5">
              {items.map(({ to, key, icon: Icon, end }) => (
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
                  {t.items[key]}
                </NavLink>
              ))}
            </div>
          </div>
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
          {ai.mode === 'demo' ? t.demo : ai.label}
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
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label={t.dialog}>
          <button className="absolute inset-0 bg-navy-950/60" aria-label={t.close} onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85%] bg-navy-900 shadow-xl">
            <button className="absolute right-3 top-4 rounded-md p-1.5 text-slate-300 hover:bg-white/10" aria-label={t.closeMenu} onClick={() => setOpen(false)}>
              <X className="h-5 w-5" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        {/* Top bar (mobile + desktop) */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/85 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button className="rounded-md p-2 text-navy-900 hover:bg-slate-100 lg:hidden" aria-label={t.open} onClick={() => setOpen(true)}>
            <Menu className="h-5 w-5" />
          </button>
          <div className="lg:hidden"><Logo className="h-12" withText /></div>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-xs text-slate-500 xl:block">{t.topNote}</div>
            <LanguageSwitch />
          </div>
        </header>

        <main id="main" className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
