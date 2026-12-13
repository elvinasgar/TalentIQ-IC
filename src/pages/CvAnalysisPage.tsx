import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, Lightbulb, ScanSearch } from 'lucide-react';
import { Badge, Button, Card, CardTitle, DemoNotice, EmptyState, PageHeader, ProgressBar, ScoreRing, Select, scoreTone } from '../components/ui';
import { useStored } from '../hooks/useStored';
import { repositories } from '../services/repositories';
import { analyzeResume } from '../services/analysis/resumeAnalyzer';
import type { ResumeAnalysis } from '../types/models';

export function CvAnalysisPage() {
  const [params, setParams] = useSearchParams();
  const resumes = useStored(() => repositories.resumes.list());
  const analyses = useStored(() => repositories.analyses.list());
  const [latestRun, setLatestRun] = useState<ResumeAnalysis | null>(null);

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
    const result = analyzeResume(resume);
    repositories.analyses.upsert(result);
    setLatestRun(result);
  };

  return (
    <>
      <PageHeader
        eyebrow="Module B · AI CV Intelligence"
        title="CV Analysis"
        description="Every score is calculated from published criteria. You can see the weight and the reason for each one."
        actions={
          <>
            <Select
              aria-label="Choose CV to analyse"
              value={selectedId}
              onChange={(e) => {
                setLatestRun(null);
                setParams({ id: e.target.value });
              }}
              className="min-w-56"
            >
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title}
                </option>
              ))}
            </Select>
            <Button onClick={run}>
              <ScanSearch className="h-4 w-4" /> Run analysis
            </Button>
          </>
        }
      />

      <DemoNotice>
        <strong>Rule-based analysis, not AI.</strong> The checks below are deterministic rules you can read in the criteria table. They do not judge
        recruiter preference or guarantee ATS parsing. An AI-powered review will be labelled separately when a service is connected.
      </DemoNotice>

      {!shown ? (
        <div className="mt-6">
          <EmptyState title="No analysis yet" description="Run the analysis to see your score, criteria breakdown and recommendations." action={<Button onClick={run}>Run analysis</Button>} />
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <div className="space-y-6">
            <Card className="flex flex-col items-center text-center">
              <ScoreRing score={shown.overallScore} />
              <p className="mt-4 text-sm font-semibold text-navy-900">Overall CV score</p>
              <p className="mt-1 text-xs text-slate-500">
                Analysed {new Date(shown.createdAt).toLocaleString()} · <Badge tone="local">Rule-based</Badge>
              </p>
            </Card>

            <Card>
              <CardTitle>Analysis history</CardTitle>
              <ul className="space-y-2 text-sm">
                {history.slice(0, 6).map((h) => (
                  <li key={h.id} className="flex items-center justify-between">
                    <span className="text-slate-600">{new Date(h.createdAt).toLocaleDateString()}</span>
                    <Badge tone={scoreTone(h.overallScore) === 'success' ? 'success' : scoreTone(h.overallScore) === 'warning' ? 'warning' : 'danger'}>
                      {h.overallScore}/100
                    </Badge>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <div className="min-w-0 space-y-6">
            <Card>
              <CardTitle>Criteria breakdown</CardTitle>
              <div className="space-y-5">
                {shown.criteria.map((c) => (
                  <div key={c.key}>
                    <div className="mb-1.5 flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-navy-900">
                        {c.label} <span className="ml-1 text-xs font-normal text-slate-500">weight {c.weight}%</span>
                      </p>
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
                <CardTitle>
                  <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Strengths</span>
                </CardTitle>
                {shown.strengths.length ? (
                  <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">{shown.strengths.map((s) => <li key={s}>{s}</li>)}</ul>
                ) : (
                  <p className="text-sm text-slate-500">No criterion reached 75 yet. Work through the recommendations.</p>
                )}
              </Card>
              <Card>
                <CardTitle>
                  <span className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-amber-600" /> Weaknesses</span>
                </CardTitle>
                {shown.weaknesses.length ? (
                  <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">{shown.weaknesses.map((s) => <li key={s}>{s}</li>)}</ul>
                ) : (
                  <p className="text-sm text-slate-500">No criterion scored below 60.</p>
                )}
              </Card>
            </div>

            <Card>
              <CardTitle>
                <span className="flex items-center gap-2"><Lightbulb className="h-4 w-4 text-brand-600" /> Recommendations</span>
              </CardTitle>
              <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
                {shown.recommendations.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ol>
            </Card>

            <Card>
              <CardTitle>Keywords missing for “{resume?.targetRole || 'your target role'}”</CardTitle>
              {shown.missingKeywords.length ? (
                <>
                  <div className="flex flex-wrap gap-2">
                    {shown.missingKeywords.map((k) => (
                      <Badge key={k}>{k}</Badge>
                    ))}
                  </div>
                  <p className="mt-3 text-xs text-slate-500">
                    Only add a keyword if it describes something you actually did. Do not add terms you cannot back up.
                  </p>
                </>
              ) : (
                <p className="text-sm text-slate-500">All core keywords for this role appear in your CV.</p>
              )}
            </Card>

            <p className="text-xs text-slate-500">
              Not included in this version: grammar checking, recruiter-perspective review and AI writing feedback. These need an AI service and are
              not simulated here.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default CvAnalysisPage;
