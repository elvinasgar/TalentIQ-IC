import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, CalendarClock, FileText, Map, MessageSquare, ScanSearch, UserCircle } from 'lucide-react';
import { Badge, ButtonLink, Card, CardTitle, DemoNotice, PageHeader, ProgressBar, ScoreRing } from '../components/ui';
import { useStored } from '../hooks/useStored';
import { repositories } from '../services/repositories';
import { STATUS_ORDER } from './TrackerPage';
import { todayIso } from '../services/utils/ids';

export function DashboardPage() {
  const profile = useStored(() => repositories.profile.get());
  const resumes = useStored(() => repositories.resumes.list());
  const analyses = useStored(() => repositories.analyses.list());
  const apps = useStored(() => repositories.applications.list());
  const sessions = useStored(() => repositories.interviews.list());
  const portfolio = useStored(() => repositories.portfolio.get());
  const jobs = useStored(() => repositories.jobs.list());
  const roadmaps = useStored(() => repositories.roadmaps.list());

  const completeness = completenessOf(profile, resumes.length > 0, portfolio.bio.length > 0, roadmaps.length > 0, sessions.length > 0);

  const latestAnalysis = [...analyses].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  const activeApps = apps.filter((a) => !['rejected', 'withdrawn', 'offer'].includes(a.status));
  const upcoming = apps
    .filter((a) => a.interviewDate && a.interviewDate >= todayIso())
    .sort((a, b) => a.interviewDate.localeCompare(b.interviewDate))
    .slice(0, 4);
  const pipeline = STATUS_ORDER.filter((s) => s.value !== 'withdrawn').map((s) => ({ ...s, count: apps.filter((a) => a.status === s.value).length }));
  const maxPipeline = Math.max(1, ...pipeline.map((p) => p.count));
  const lastSession = sessions[0];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const firstName = profile.fullName.split(' ')[0] || 'there';

  return (
    <>
      <PageHeader
        eyebrow="Dashboard"
        title={`${greeting}, ${firstName}`}
        description={profile.targetRole ? `You are working towards ${profile.targetRole}. Here is where things stand.` : 'Here is where things stand.'}
        actions={<ButtonLink to="/app/cv">Open CV Studio</ButtonLink>}
      />

      <DemoNotice>
        Sample data is pre-filled so every module has something to show. Scores come from local rules, and sample items are labelled demo. Change
        your profile in Settings to replace them.
      </DemoNotice>

      {/* KPI row */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={<FileText className="h-4 w-4" />} label="CVs" value={resumes.length} hint={resumes[0] ? `Latest: ${resumes[0].title}` : 'Create your first CV'} to="/app/cv" />
        <Kpi icon={<ScanSearch className="h-4 w-4" />} label="Latest CV score" value={latestAnalysis ? `${latestAnalysis.overallScore}/100` : '—'} hint={latestAnalysis ? 'Rule-based analysis' : 'Run an analysis'} to="/app/cv/analysis" />
        <Kpi icon={<Briefcase className="h-4 w-4" />} label="Active applications" value={activeApps.length} hint={`${apps.length} tracked in total`} to="/app/tracker" />
        <Kpi icon={<CalendarClock className="h-4 w-4" />} label="Upcoming interviews" value={upcoming.length} hint={upcoming[0] ? `Next: ${upcoming[0].interviewDate}` : 'None scheduled'} to="/app/tracker" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        {/* Profile completeness + quick actions */}
        <Card className="xl:col-span-1">
          <CardTitle>Profile completeness</CardTitle>
          <div className="flex items-center gap-5">
            <ScoreRing score={completeness.percent} size={96} label={`Profile ${completeness.percent} percent complete`} />
            <ul className="space-y-1.5 text-xs">
              {completeness.items.map((i) => (
                <li key={i.label} className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${i.done ? 'bg-emerald-500' : 'bg-slate-300'}`} aria-hidden />
                  <span className={i.done ? 'text-slate-700' : 'text-slate-500'}>{i.label}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-6 grid gap-2">
            <QuickLink to="/app/cv" label="Edit a CV" icon={<FileText className="h-4 w-4" />} />
            <QuickLink to="/app/jobs" label="Match a job description" icon={<Briefcase className="h-4 w-4" />} />
            <QuickLink to="/app/roadmap" label="Plan my next role" icon={<Map className="h-4 w-4" />} />
            <QuickLink to="/app/interview" label="Practise an interview" icon={<MessageSquare className="h-4 w-4" />} />
            <QuickLink to="/app/portfolio" label="Update my portfolio" icon={<UserCircle className="h-4 w-4" />} />
          </div>
        </Card>

        {/* Pipeline */}
        <Card className="xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <CardTitle>Application pipeline</CardTitle>
            <Link to="/app/tracker" className="text-xs font-medium text-brand-600 hover:text-brand-500">Open tracker →</Link>
          </div>
          {apps.length === 0 ? (
            <p className="text-sm text-slate-500">No applications yet. Add one in the tracker.</p>
          ) : (
            <div className="space-y-3">
              {pipeline.map((p) => (
                <div key={p.value} className="grid grid-cols-[110px_minmax(0,1fr)_32px] items-center gap-3 text-sm">
                  <span className="text-slate-600">{p.label}</span>
                  <ProgressBar value={(p.count / maxPipeline) * 100} label={`${p.label} count`} />
                  <span className="text-right font-semibold text-navy-950">{p.count}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Upcoming interviews */}
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <CardTitle>Upcoming interviews</CardTitle>
          </div>
          {upcoming.length === 0 ? (
            <p className="text-sm text-slate-500">Nothing scheduled. Practise in the simulator in the meantime.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {upcoming.map((a) => (
                <li key={a.id} className="flex items-center justify-between py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-navy-900">{a.position}</p>
                    <p className="truncate text-xs text-slate-500">{a.company}</p>
                  </div>
                  <Badge tone="warning">{a.interviewDate}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Recent job matches & practice */}
        <Card>
          <CardTitle>Recent activity</CardTitle>
          <ul className="space-y-3 text-sm">
            <li className="flex justify-between gap-3"><span className="text-slate-600">Saved job descriptions</span><span className="font-semibold">{jobs.length}</span></li>
            <li className="flex justify-between gap-3"><span className="text-slate-600">Roadmaps generated</span><span className="font-semibold">{roadmaps.length}</span></li>
            <li className="flex justify-between gap-3"><span className="text-slate-600">Interview sessions</span><span className="font-semibold">{sessions.length}</span></li>
            <li className="flex justify-between gap-3">
              <span className="text-slate-600">Last practice average</span>
              <span className="font-semibold">{lastSession && lastSession.answers.length ? Math.round(lastSession.answers.reduce((s, a) => s + a.score, 0) / lastSession.answers.length) : '—'}</span>
            </li>
          </ul>
        </Card>

        {/* Next steps */}
        <Card className="xl:col-span-2">
          <CardTitle>Suggested next steps</CardTitle>
          <ol className="space-y-3">
            {nextSteps({ resumeCount: resumes.length, analysisScore: latestAnalysis?.overallScore ?? null, jobs: jobs.length, sessions: sessions.length, apps: apps.length }).map((step, i) => (
              <li key={step.title} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-600">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-navy-900">{step.title}</p>
                  <p className="text-xs text-slate-500">{step.detail}</p>
                </div>
                <Link to={step.to} className="shrink-0 text-xs font-medium text-brand-600 hover:text-brand-500" aria-label={step.title}>
                  Open <ArrowRight className="inline h-3 w-3" />
                </Link>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </>
  );
}

function Kpi({ icon, label, value, hint, to }: { icon: ReactNode; label: string; value: string | number; hint: string; to: string }) {
  return (
    <Link to={to} className="group rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow">
      <div className="flex items-center justify-between text-slate-500">
        <span className="text-xs font-medium uppercase tracking-wider">{label}</span>
        <span className="text-brand-600">{icon}</span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-navy-950">{value}</p>
      <p className="mt-1 truncate text-xs text-slate-500 group-hover:text-slate-700">{hint}</p>
    </Link>
  );
}

function QuickLink({ to, label, icon }: { to: string; label: string; icon: ReactNode }) {
  return (
    <Link to={to} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-navy-900 transition hover:border-brand-200 hover:bg-brand-50/50">
      <span className="flex items-center gap-2.5"><span className="text-brand-600">{icon}</span>{label}</span>
      <ArrowRight className="h-3.5 w-3.5 text-slate-400" aria-hidden />
    </Link>
  );
}

function completenessOf(profile: { fullName: string; headline: string; email: string; bio: string; targetRole: string }, hasCv: boolean, hasPortfolio: boolean, hasRoadmap: boolean, hasPractice: boolean) {
  const items = [
    { label: 'Name and headline', done: !!profile.fullName && !!profile.headline },
    { label: 'Contact email', done: !!profile.email },
    { label: 'Short bio', done: profile.bio.length > 40 },
    { label: 'Target role set', done: !!profile.targetRole },
    { label: 'At least one CV', done: hasCv },
    { label: 'Portfolio bio written', done: hasPortfolio },
    { label: 'Career roadmap created', done: hasRoadmap },
    { label: 'Interview practice done', done: hasPractice },
  ];
  const percent = Math.round((items.filter((i) => i.done).length / items.length) * 100);
  return { percent, items };
}

function nextSteps(s: { resumeCount: number; analysisScore: number | null; jobs: number; sessions: number; apps: number }) {
  const steps: { title: string; detail: string; to: string }[] = [];
  if (s.analysisScore === null) steps.push({ title: 'Run a CV analysis', detail: 'See which criteria hold your CV back, with the reason for each score.', to: '/app/cv/analysis' });
  else if (s.analysisScore < 75) steps.push({ title: 'Improve the weakest CV criteria', detail: `Your latest rule-based score is ${s.analysisScore}/100. Work through the recommendations.`, to: '/app/cv/analysis' });
  if (s.jobs === 0) steps.push({ title: 'Match a job you want', detail: 'Paste a job description to see skill gaps and recommended wording changes.', to: '/app/jobs' });
  if (s.sessions === 0) steps.push({ title: 'Practise one interview question set', detail: 'Write answers and get structure-based feedback.', to: '/app/interview' });
  if (s.apps === 0) steps.push({ title: 'Start tracking applications', detail: 'Add applications so you can see your pipeline and upcoming interviews.', to: '/app/tracker' });
  steps.push({ title: 'Plan your next career step', detail: 'Generate a template roadmap from your current level to your target role.', to: '/app/roadmap' });
  return steps.slice(0, 4);
}

export default DashboardPage;
