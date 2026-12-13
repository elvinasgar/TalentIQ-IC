import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Copy, Lightbulb, ScanSearch, ShieldCheck } from 'lucide-react';
import { Badge, Button, Card, CardTitle, DemoNotice, EmptyState, PageHeader, ProgressBar, ScoreRing, Select, scoreTone } from '../components/ui';
import { useStored, useTransientMessage } from '../hooks/useStored';
import { repositories } from '../services/repositories';
import { analyzeResume, LENS_INFO } from '../services/analysis/resumeAnalyzer';
import { buildAiReviewPrompt } from '../services/analysis/aiPrompt';
import type { ResumeAnalysis, ReviewLens } from '../types/models';

const LENSES = Object.keys(LENS_INFO) as ReviewLens[];

export function CvAnalysisPage() {
  const [params, setParams] = useSearchParams();
  const resumes = useStored(() => repositories.resumes.list());
  const analyses = useStored(() => repositories.analyses.list());
  const [latestRun, setLatestRun] = useState<ResumeAnalysis | null>(null);
  const [lens, setLens] = useState<ReviewLens>('ats');
  const [message, setMessage] = useTransientMessage();

  const selectedId = params.get('id') ?? resumes[0]?.id ?? '';
  const resume = resumes.find((r) => r.id === selectedId);

  const history = useMemo(
    () => analyses.filter((a) => a.resumeId === selectedId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [analyses, selectedId],
  );
  const shown = latestRun && latestRun.resumeId === selectedId ? latestRun : history[0] ?? null;

  if (resumes.length === 0) {
    return (
      <>
        <PageHeader eyebrow="Module B · AI CV Intelligence" title="CV Analysis" />
        <EmptyState title="No CV to analyse" description="Create a CV in CV Studio first, then return here for an explainable score." />
      </>
    );
  }

  const run = () => {
    if (!resume) return;
    const result = analyzeResume(resume, lens);
    repositories.analyses.upsert(result);
    setLatestRun(result);
  };

  const copyPrompt = async () => {
    if (!resume) return;
    const text = buildAiReviewPrompt(resume, lens);
    try {
      await navigator.clipboard.writeText(text);
      setMessage('Review prompt copied. Paste it into the AI assistant you choose.');
    } catch {
      setMessage('Could not copy automatically. Select the prompt text in the box below and copy it.');
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Module B · AI CV Intelligence"
        title="CV Analysis"
        description="Check your CV the way different reviewers would. Every score shows its criteria and weights."
        actions={
          <>
            <Select aria-label="Choose CV to analyse" value={selectedId} onChange={(e) => { setLatestRun(null); setParams({ id: e.target.value }); }} className="min-w-52">
              {resumes.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
            </Select>
            <Select aria-label="Review lens" value={lens} onChange={(e) => { setLens(e.target.value as ReviewLens); setLatestRun(null); }} className="min-w-52">
              {LENSES.map((l) => <option key={l} value={l}>{LENS_INFO[l].label}</option>)}
            </Select>
            <Button onClick={run}><ScanSearch className="h-4 w-4" /> Run analysis</Button>
          </>
        }
      />

      <DemoNotice>
        <strong>Rule-based analysis, not AI.</strong> {LENS_INFO[lens].description} Scores do not guarantee how any system or person will judge your CV.
      </DemoNotice>

      {message && <div role="status" className="mt-4 rounded-lg border border-brand-100 bg-brand-50 px-4 py-2.5 text-sm text-brand-600">{message}</div>}

      {!shown ? (
        <div className="mt-6">
          <EmptyState title="No analysis yet" description="Run the analysis to see your score, criteria breakdown and recommendations." action={<Button onClick={run}>Run analysis</Button>} />
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <div className="space-y-6">
            <Card className="flex flex-col items-center text-center">
              <ScoreRing score={shown.overallScore} />
              <p className="mt-4 text-sm font-semibold text-navy-900">{LENS_INFO[shown.lens ?? 'ats'].label} score</p>
              <p className="mt-1 text-xs text-slate-500">Analysed {new Date(shown.createdAt).toLocaleString()} · <Badge tone="local">Rule-based</Badge></p>
            </Card>

            <Card>
              <CardTitle>Analysis history</CardTitle>
              <ul className="space-y-2 text-sm">
                {history.slice(0, 6).map((h) => (
                  <li key={h.id} className="flex items-center justify-between">
                    <span className="text-slate-600">{new Date(h.createdAt).toLocaleDateString()} · {LENS_INFO[h.lens ?? 'ats'].label}</span>
                    <Badge tone={scoreTone(h.overallScore) === 'success' ? 'success' : scoreTone(h.overallScore) === 'warning' ? 'warning' : 'danger'}>{h.overallScore}/100</Badge>
                  </li>
                ))}
              </ul>
            </Card>

            <Card>
              <CardTitle>Review with an AI assistant</CardTitle>
              <p className="mb-3 text-xs text-slate-500">Copies a ready prompt with your CV text. TalentIQ sends nothing anywhere. You choose which assistant to paste it into.</p>
              <Button variant="secondary" className="w-full" onClick={copyPrompt} disabled={!resume}><Copy className="h-4 w-4" /> Copy review prompt</Button>
            </Card>
          </div>

          <div className="min-w-0 space-y-6">
            {shown.layoutRisks && shown.layoutRisks.length > 0 && (
              <Card>
                <CardTitle><span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-amber-600" /> Layout checks</span></CardTitle>
                <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">{shown.layoutRisks.map((r) => <li key={r}>{r}</li>)}</ul>
              </Card>
            )}

            <Card>
              <CardTitle>Criteria breakdown</CardTitle>
              <div className="space-y-5">
                {shown.criteria.map((c) => (
                  <div key={c.key}>
                    <div className="mb-1.5 flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-navy-900">{c.label} <span className="ml-1 text-xs font-normal text-slate-500">weight {c.weight}%</span></p>
                      <span className="text-sm font-semibold text-navy-950">{c.score}</span>
                    </div>
                    <ProgressBar value={c.score} tone={scoreTone(c.score)} label={`${c.label} score`} />
                    <p className="mt-1.5 text-xs text-slate-500">{c.note}</p>
                  </div>
                ))}
              </div>
            </Card>

            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardTitle><span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Strengths</span></CardTitle>
                {shown.strengths.length ? <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">{shown.strengths.map((s) => <li key={s}>{s}</li>)}</ul> : <p className="text-sm text-slate-500">No criterion reached 75 yet. Work through the recommendations.</p>}
              </Card>
              <Card>
                <CardTitle><span className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-amber-600" /> Weaknesses</span></CardTitle>
                {shown.weaknesses.length ? <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">{shown.weaknesses.map((s) => <li key={s}>{s}</li>)}</ul> : <p className="text-sm text-slate-500">No criterion scored below 60.</p>}
              </Card>
            </div>

            <Card>
              <CardTitle><span className="flex items-center gap-2"><Lightbulb className="h-4 w-4 text-brand-600" /> Recommendations</span></CardTitle>
              <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">{shown.recommendations.map((r) => <li key={r}>{r}</li>)}</ol>
            </Card>

            <Card>
              <CardTitle>Keywords missing for “{resume?.targetRole || 'your target role'}”</CardTitle>
              {shown.missingKeywords.length ? (
                <>
                  <div className="flex flex-wrap gap-2">{shown.missingKeywords.map((k) => <Badge key={k}>{k}</Badge>)}</div>
                  <p className="mt-3 text-xs text-slate-500">Only add a keyword if it describes something you actually did.</p>
                </>
              ) : (
                <p className="text-sm text-slate-500">All core keywords for this role appear in your CV.</p>
              )}
            </Card>
          </div>
        </div>
      )}
    </>
  );
}

export default CvAnalysisPage;
