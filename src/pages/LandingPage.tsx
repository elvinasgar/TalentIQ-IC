import type { MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, CheckCircle2, FileText, Map, MessageSquare, ScanSearch, UserCircle, KanbanSquare } from 'lucide-react';
import { Badge } from '../components/ui';
import { Logo } from '../components/layout/Logo';
import { LanguageSwitch, useCopy } from '../i18n/useLanguage';

const scrollTo = (id: string) => (e: MouseEvent) => {
  e.preventDefault();
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
};

const EN = {
  nav: { modules: 'Modules', how: 'How it works', transparency: 'Transparency', open: 'Open app' },
  badge: 'Frontend MVP · Demo mode',
  headline: ['Your career.', 'Your potential.', 'Your next opportunity.'],
  lead: 'TalentIQ helps students, graduates and professionals build a strong CV, see how they compare with real job descriptions, plan their next role and prepare for interviews. Everything runs in your browser.',
  ctaDashboard: 'Explore the dashboard',
  ctaScores: 'How scores are calculated',
  noAccount: 'No account needed. Sample data is included so you can explore every module.',
  previewLabel: 'CV analysis preview',
  illustration: 'Illustration',
  nextStep: 'Next step',
  nextStepText: 'Add a measurable result to 3 bullet points in your latest role.',
  matchIllustration: 'Job match (illustration)',
  criteria: { experience: 'Experience', achievements: 'Measurable achievements', skills: 'Skills coverage' },
  modulesEyebrow: 'Modules',
  modulesTitle: 'Everything you need for your next move',
  modulesLead: 'Each tool works on its own and shares one profile, so your information stays consistent.',
  open: 'Open',
  modules: {
    cv: ['CV Studio', 'Create, edit and export CVs in ATS-friendly and specialist templates. Keep versions for every application.'],
    analysis: ['CV Analysis', 'A score built from published criteria, with the reason for every point and clear next steps.'],
    jobs: ['Job Matching', 'Compare a job description with your CV. See matching skills, gaps, and wording to consider.'],
    roadmap: ['Career Roadmap', 'Stages, competencies, certifications and milestones from your current level to your target role.'],
    interview: ['Interview Simulator', 'Practise with a question bank and get structured feedback on each answer.'],
    portfolio: ['Career Portfolio', 'A professional profile you can export as a standalone page and share.'],
    tracker: ['Application Tracker', 'A pipeline from saved to offer, with filters, sorting and interview dates.'],
  },
  howEyebrow: 'How it works',
  howTitle: 'Three steps from draft to decision',
  steps: [
    ['Build your profile', 'Add your experience and skills once. Use it across every tool.'],
    ['Measure and improve', 'Analyse your CV, match it against real job descriptions and fix the gaps you can evidence.'],
    ['Prepare and track', 'Practise interviews, follow a roadmap, and keep every application in one place.'],
  ],
  transEyebrow: 'Transparency',
  transTitle: 'We label what is real and what is demo',
  transBody: 'In this version, scores come from published, rule-based criteria, not from a hidden model. Generated text and sample content are marked as demo. No result is presented as AI analysis unless an AI service is connected.',
  transList: [
    'CV and job scores show their criteria and weights.',
    'Missing skills are shown as skills to develop, never added to your CV.',
    'Your data stays in this browser. Export or delete it at any time in Settings.',
    'No payment, login or public hosting is active yet.',
  ],
  ctaTitle: 'Start with the dashboard',
  ctaLead: 'Explore the sample data, then replace it with your own.',
  ctaButton: 'Open TalentIQ',
  footerTag: 'TalentIQ · Your Career. Your Potential. Your Next Opportunity.',
  footerNote: 'Frontend MVP · Data stored in your browser',
};

const AZ: typeof EN = {
  nav: { modules: 'Modullar', how: 'Necə işləyir', transparency: 'Şəffaflıq', open: 'Tətbiqi aç' },
  badge: 'Frontend MVP · Demo rejimi',
  headline: ['Karyeranız.', 'Potensialınız.', 'Növbəti imkanınız.'],
  lead: 'TalentIQ tələbələrə, məzunlara və peşəkarlara güclü CV hazırlamağa, real vakansiya təsvirləri ilə müqayisə etməyə, növbəti vəzifəni planlaşdırmağa və müsahibəyə hazırlaşmağa kömək edir. Hər şey brauzerinizdə işləyir.',
  ctaDashboard: 'Ana səhifəni kəşf edin',
  ctaScores: 'Ballar necə hesablanır',
  noAccount: 'Hesab tələb olunmur. Hər modulu sınamaq üçün nümunə məlumat daxildir.',
  previewLabel: 'CV analizi önizləmə',
  illustration: 'İllüstrasiya',
  nextStep: 'Növbəti addım',
  nextStepText: 'Son iş yerinizdəki 3 maddəyə ölçülə bilən nəticə əlavə edin.',
  matchIllustration: 'Vakansiya uyğunluğu (illüstrasiya)',
  criteria: { experience: 'Təcrübə', achievements: 'Ölçülə bilən nailiyyətlər', skills: 'Bacarıqların əhatəsi' },
  modulesEyebrow: 'Modullar',
  modulesTitle: 'Növbəti addımınız üçün lazım olan hər şey',
  modulesLead: 'Hər alət ayrıca işləyir və eyni profili paylaşır, ona görə məlumatlarınız uyğun qalır.',
  open: 'Aç',
  modules: {
    cv: ['CV Studio', 'CV-ləri ATS-ə uyğun və ixtisas şablonlarında yaradın, redaktə edin və ixrac edin. Hər müraciət üçün versiyaları saxlayın.'],
    analysis: ['CV analizi', 'Açıq meyarlardan qurulan bal, hər bal üçün səbəb və aydın növbəti addımlar.'],
    jobs: ['Vakansiya uyğunluğu', 'Vakansiya təsvirini CV-nizlə müqayisə edin. Uyğun bacarıqları, boşluqları və nəzərə alınmalı ifadələri görün.'],
    roadmap: ['Karyera planı', 'Hazırkı səviyyənizdən hədəf vəzifəyə qədər mərhələlər, kompetensiyalar, sertifikatlar və çatdırılmalar.'],
    interview: ['Müsahibə simulyatoru', 'Sual bankı ilə məşq edin və hər cavab üzrə strukturlaşdırılmış rəy alın.'],
    portfolio: ['Karyera portfeli', 'Ayrıca səhifə kimi ixrac edib paylaşa biləcəyiniz peşəkar profil.'],
    tracker: ['Müraciət izləyici', 'Saxlanılandan təklifə qədər proses, filtrlər, çeşidləmə və müsahibə tarixləri.'],
  },
  howEyebrow: 'Necə işləyir',
  howTitle: 'Layihədən qərara üç addım',
  steps: [
    ['Profilinizi qurun', 'Təcrübənizi və bacarıqlarınızı bir dəfə əlavə edin. Bütün alətlərdə istifadə olunur.'],
    ['Ölçün və təkmilləşdirin', 'CV-nizi analiz edin, real vakansiya təsvirləri ilə müqayisə edin və sübut edə biləcəyiniz boşluqları aradan qaldırın.'],
    ['Hazırlaşın və izləyin', 'Müsahibələrə məşq edin, plan izləyin və hər müraciəti bir yerdə saxlayın.'],
  ],
  transEyebrow: 'Şəffaflıq',
  transTitle: 'Real və demo olanı ayırırıq',
  transBody: 'Bu versiyada ballar gizli modeldən yox, açıq, qaydalara əsaslanan meyarlardan gəlir. Yaradılmış mətn və nümunə məzmun demo kimi işarələnir. AI xidməti qoşulmayana qədər heç bir nəticə süni intellekt analizi kimi təqdim olunmur.',
  transList: [
    'CV və vakansiya balları öz meyarlarını və çəkilərini göstərir.',
    'Çatışmayan bacarıqlar yalnız inkişaf etdiriləcək bacarıq kimi göstərilir, heç vaxt CV-nizə əlavə olunmur.',
    'Məlumatlarınız bu brauzerdə qalır. İstənilən vaxt Parametrlərdən ixrac edə və ya silə bilərsiniz.',
    'Hələlik ödəniş, giriş və ictimai hosting aktiv deyil.',
  ],
  ctaTitle: 'Ana səhifədən başlayın',
  ctaLead: 'Nümunə məlumata baxın, sonra öz məlumatınızla əvəz edin.',
  ctaButton: 'TalentIQ-i aç',
  footerTag: 'TalentIQ · Karyeranız. Potensialınız. Növbəti imkanınız.',
  footerNote: 'Frontend MVP · Məlumatlar brauzerinizdə saxlanılır',
};

const MODULE_ICONS = [FileText, ScanSearch, Briefcase, Map, MessageSquare, UserCircle, KanbanSquare];
const MODULE_LINKS = ['/app/cv', '/app/cv/analysis', '/app/jobs', '/app/roadmap', '/app/interview', '/app/portfolio', '/app/tracker'];
const MODULE_KEYS = ['cv', 'analysis', 'jobs', 'roadmap', 'interview', 'portfolio', 'tracker'] as const;

export function LandingPage() {
  const t = useCopy({ en: EN, az: AZ });

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Logo className="h-14" withText />
          <nav aria-label="Primary" className="hidden items-center gap-7 text-sm text-slate-600 md:flex">
            <a href="#modules" onClick={scrollTo('modules')} className="hover:text-navy-950">{t.nav.modules}</a>
            <a href="#how" onClick={scrollTo('how')} className="hover:text-navy-950">{t.nav.how}</a>
            <a href="#transparency" onClick={scrollTo('transparency')} className="hover:text-navy-950">{t.nav.transparency}</a>
          </nav>
          <div className="flex items-center gap-3">
            <LanguageSwitch />
            <Link to="/app" className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand-600 px-4 text-sm font-medium text-white shadow-sm shadow-brand-600/20 hover:bg-brand-500">
              {t.nav.open} <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 pb-20 pt-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:px-8 lg:pb-28 lg:pt-24">
            <div>
              <Badge tone="brand">{t.badge}</Badge>
              <h1 className="mt-5 text-4xl font-semibold leading-[1.1] tracking-tight text-navy-950 sm:text-5xl">
                {t.headline[0]}<br className="hidden sm:block" /> {t.headline[1]} <span className="text-brand-600">{t.headline[2]}</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">{t.lead}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link to="/app" className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 text-sm font-medium text-white shadow-sm shadow-brand-600/20 hover:bg-brand-500">
                  {t.ctaDashboard} <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <a href="#transparency" onClick={scrollTo('transparency')} className="inline-flex h-11 items-center justify-center rounded-lg px-5 text-sm font-medium text-navy-900 ring-1 ring-inset ring-slate-300 hover:bg-slate-50">
                  {t.ctaScores}
                </a>
              </div>
              <p className="mt-4 text-xs text-slate-500">{t.noAccount}</p>
            </div>

            {/* Product preview card */}
            <div aria-hidden className="relative mx-auto w-full max-w-md">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xl shadow-navy-900/5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t.previewLabel}</p>
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 ring-1 ring-amber-300">{t.illustration}</span>
                </div>
                <div className="mt-4 flex items-center gap-5">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full border-[7px] border-brand-600 text-xl font-semibold text-navy-950">78</div>
                  <div className="flex-1 space-y-2.5">
                    {([[t.criteria.experience, 82], [t.criteria.achievements, 61], [t.criteria.skills, 100]] as [string, number][]).map(([label, v]) => (
                      <div key={label}>
                        <div className="mb-1 flex justify-between text-[11px] text-slate-600"><span>{label}</span><span>{v}</span></div>
                        <div className="h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand-500" style={{ width: `${v}%` }} /></div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-5 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                  <p className="font-semibold text-navy-900">{t.nextStep}</p>
                  <p className="mt-1">{t.nextStepText}</p>
                </div>
              </div>
              <div className="absolute -bottom-5 -left-4 hidden rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-lg sm:block">
                <p className="text-[11px] text-slate-500">{t.matchIllustration}</p>
                <p className="text-lg font-semibold text-navy-950">74<span className="text-xs font-normal text-slate-500"> / 100</span></p>
              </div>
            </div>
          </div>
        </section>

        {/* Modules */}
        <section id="modules" className="border-t border-slate-200 bg-slate-50/60 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">{t.modulesEyebrow}</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-navy-950">{t.modulesTitle}</h2>
              <p className="mt-3 text-slate-600">{t.modulesLead}</p>
            </div>
            <div className="mt-12 grid gap-px overflow-hidden rounded-2xl bg-slate-200 ring-1 ring-slate-200 sm:grid-cols-2 lg:grid-cols-3">
              {MODULE_KEYS.map((key, i) => {
                const Icon = MODULE_ICONS[i];
                const [title, body] = t.modules[key];
                return (
                  <Link key={key} to={MODULE_LINKS[i]} className="group flex flex-col bg-white p-7 transition hover:bg-brand-50/40">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100 text-brand-600"><Icon className="h-5 w-5" aria-hidden /></span>
                    <h3 className="mt-5 text-base font-semibold text-navy-950">{title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{body}</p>
                    <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-brand-600">{t.open} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden /></span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">{t.howEyebrow}</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-navy-950">{t.howTitle}</h2>
            <ol className="mt-12 grid gap-8 md:grid-cols-3">
              {t.steps.map(([title, body], i) => (
                <li key={title} className="border-t-2 border-brand-600 pt-6">
                  <p className="text-xs font-semibold text-brand-600">0{i + 1}</p>
                  <h3 className="mt-2 text-lg font-semibold text-navy-950">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Transparency */}
        <section id="transparency" className="bg-navy-900 py-20 text-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-400">{t.transEyebrow}</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight">{t.transTitle}</h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">{t.transBody}</p>
            </div>
            <ul className="space-y-4">
              {t.transList.map((line) => (
                <li key={line} className="flex gap-3 text-sm text-slate-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" aria-hidden />
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
            <h2 className="text-3xl font-semibold tracking-tight text-navy-950">{t.ctaTitle}</h2>
            <p className="mt-3 text-slate-600">{t.ctaLead}</p>
            <Link to="/app" className="mt-8 inline-flex h-11 items-center gap-2 rounded-lg bg-brand-600 px-6 text-sm font-medium text-white shadow-sm shadow-brand-600/20 hover:bg-brand-500">
              {t.ctaButton} <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 py-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>{t.footerTag}</p>
          <p>{t.footerNote}</p>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
