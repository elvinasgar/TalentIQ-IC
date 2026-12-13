import type { MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, CheckCircle2, FileText, Map, MessageSquare, ScanSearch, Sparkles, UserCircle, KanbanSquare } from 'lucide-react';
import { Badge } from '../components/ui';

const scrollTo = (id: string) => (e: MouseEvent) => {
  e.preventDefault();
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
};

const MODULES = [
  { icon: FileText, title: 'CV Studio', body: 'Create, edit and export CVs in ATS-friendly and specialist templates. Keep versions for every application.', status: 'Available' as const, to: '/app/cv' },
  { icon: ScanSearch, title: 'CV Analysis', body: 'A score built from published criteria, with the reason for every point and clear next steps.', status: 'Available' as const, to: '/app/cv/analysis' },
  { icon: Briefcase, title: 'Job Matching', body: 'Compare a job description with your CV. See matching skills, gaps, and wording to consider.', status: 'Available' as const, to: '/app/jobs' },
  { icon: Map, title: 'Career Roadmap', body: 'Stages, competencies, certifications and milestones from your current level to your target role.', status: 'Available' as const, to: '/app/roadmap' },
  { icon: MessageSquare, title: 'Interview Simulator', body: 'Practise with a question bank and get structured feedback on each answer.', status: 'Available' as const, to: '/app/interview' },
  { icon: UserCircle, title: 'Career Portfolio', body: 'A professional profile you can export as a standalone page and share.', status: 'Available' as const, to: '/app/portfolio' },
  { icon: KanbanSquare, title: 'Application Tracker', body: 'A pipeline from saved to offer, with filters, sorting and interview dates.', status: 'Available' as const, to: '/app/tracker' },
];

const STEPS = [
  { title: 'Build your profile', body: 'Add your experience and skills once. Use it across every tool.' },
  { title: 'Measure and improve', body: 'Analyse your CV, match it against real job descriptions and fix the gaps you can evidence.' },
  { title: 'Prepare and track', body: 'Practise interviews, follow a roadmap, and keep every application in one place.' },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-white"><Sparkles className="h-4 w-4" aria-hidden /></span>
            <span className="leading-tight">
              <span className="block text-sm font-semibold text-navy-950">TalentIQ</span>
              <span className="block text-[11px] text-slate-500">by IndustrCons</span>
            </span>
          </Link>
          <nav aria-label="Primary" className="hidden items-center gap-7 text-sm text-slate-600 md:flex">
            <a href="#modules" onClick={scrollTo("modules")} className="hover:text-navy-950">Modules</a>
            <a href="#how" onClick={scrollTo("how")} className="hover:text-navy-950">How it works</a>
            <a href="#transparency" onClick={scrollTo("transparency")} className="hover:text-navy-950">Transparency</a>
          </nav>
          <Link to="/app" className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand-600 px-4 text-sm font-medium text-white shadow-sm shadow-brand-600/20 hover:bg-brand-500">
            Open app <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 pb-20 pt-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:px-8 lg:pb-28 lg:pt-24">
            <div>
              <Badge tone="brand">Frontend MVP · Demo mode</Badge>
              <h1 className="mt-5 text-4xl font-semibold leading-[1.1] tracking-tight text-navy-950 sm:text-5xl">
                Your career. Your potential.<br className="hidden sm:block" /> <span className="text-brand-600">Your next opportunity.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                TalentIQ helps students, graduates and professionals build a strong CV, see how they compare with real job descriptions, plan their next
                role and prepare for interviews. Everything runs in your browser.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link to="/app" className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 text-sm font-medium text-white shadow-sm shadow-brand-600/20 hover:bg-brand-500">
                  Explore the dashboard <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <a href="#transparency" onClick={scrollTo("transparency")} className="inline-flex h-11 items-center justify-center rounded-lg px-5 text-sm font-medium text-navy-900 ring-1 ring-inset ring-slate-300 hover:bg-slate-50">
                  How scores are calculated
                </a>
              </div>
              <p className="mt-4 text-xs text-slate-500">No account needed. Sample data is included so you can explore every module.</p>
            </div>

            {/* Product preview card */}
            <div aria-hidden className="relative mx-auto w-full max-w-md">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xl shadow-navy-900/5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">CV analysis preview</p>
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 ring-1 ring-amber-300">Illustration</span>
                </div>
                <div className="mt-4 flex items-center gap-5">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full border-[7px] border-brand-600 text-xl font-semibold text-navy-950">78</div>
                  <div className="flex-1 space-y-2.5">
                    {[['Experience', 82], ['Measurable achievements', 61], ['Skills coverage', 100]].map(([label, v]) => (
                      <div key={label as string}>
                        <div className="mb-1 flex justify-between text-[11px] text-slate-600"><span>{label}</span><span>{v}</span></div>
                        <div className="h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand-500" style={{ width: `${v}%` }} /></div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-5 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                  <p className="font-semibold text-navy-900">Next step</p>
                  <p className="mt-1">Add a measurable result to 3 bullet points in your latest role.</p>
                </div>
              </div>
              <div className="absolute -bottom-5 -left-4 hidden rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-lg sm:block">
                <p className="text-[11px] text-slate-500">Job match (illustration)</p>
                <p className="text-lg font-semibold text-navy-950">74<span className="text-xs font-normal text-slate-500"> / 100</span></p>
              </div>
            </div>
          </div>
        </section>

        {/* Modules */}
        <section id="modules" className="border-t border-slate-200 bg-slate-50/60 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">Modules</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-navy-950">Everything you need for your next move</h2>
              <p className="mt-3 text-slate-600">Each tool works on its own and shares one profile, so your information stays consistent.</p>
            </div>
            <div className="mt-12 grid gap-px overflow-hidden rounded-2xl bg-slate-200 ring-1 ring-slate-200 sm:grid-cols-2 lg:grid-cols-3">
              {MODULES.map(({ icon: Icon, title, body, to }) => (
                <Link key={title} to={to} className="group flex flex-col bg-white p-7 transition hover:bg-brand-50/40">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100 text-brand-600"><Icon className="h-5 w-5" aria-hidden /></span>
                  <h3 className="mt-5 text-base font-semibold text-navy-950">{title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{body}</p>
                  <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-brand-600">Open <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden /></span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">How it works</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-navy-950">Three steps from draft to decision</h2>
            <ol className="mt-12 grid gap-8 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="border-t-2 border-brand-600 pt-6">
                  <p className="text-xs font-semibold text-brand-600">0{i + 1}</p>
                  <h3 className="mt-2 text-lg font-semibold text-navy-950">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Transparency */}
        <section id="transparency" className="bg-navy-900 py-20 text-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-400">Transparency</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight">We label what is real and what is demo</h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                In this version, scores come from published, rule-based criteria, not from a hidden model. Generated text and sample content are
                marked as demo. No result is presented as AI analysis unless an AI service is connected.
              </p>
            </div>
            <ul className="space-y-4">
              {[
                'CV and job scores show their criteria and weights.',
                'Missing skills are shown as skills to develop, never added to your CV.',
                'Your data stays in this browser. Export or delete it at any time in Settings.',
                'No payment, login or public hosting is active yet.',
              ].map((t) => (
                <li key={t} className="flex gap-3 text-sm text-slate-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
            <h2 className="text-3xl font-semibold tracking-tight text-navy-950">Start with the dashboard</h2>
            <p className="mt-3 text-slate-600">Explore the sample data, then replace it with your own.</p>
            <Link to="/app" className="mt-8 inline-flex h-11 items-center gap-2 rounded-lg bg-brand-600 px-6 text-sm font-medium text-white shadow-sm shadow-brand-600/20 hover:bg-brand-500">
              Open TalentIQ <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 py-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>TalentIQ by IndustrCons · Your Career. Your Potential. Your Next Opportunity.</p>
          <p>Frontend MVP · Data stored in your browser</p>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
