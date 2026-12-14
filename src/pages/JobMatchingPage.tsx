import { useMemo, useState } from 'react';
import { Copy, Trash2, Upload } from 'lucide-react';
import { Badge, Button, Card, CardTitle, DemoNotice, EmptyState, Field, Input, PageHeader, ProgressBar, ScoreRing, Select, Textarea, scoreTone } from '../components/ui';
import { useStored, useTransientMessage } from '../hooks/useStored';
import { repositories } from '../services/repositories';
import { matchJob } from '../services/analysis/jobMatcher';
import { buildCoverLetterDraft } from '../services/career/coverLetter';
import { CvVacancyCompare } from '../components/match/CvVacancyCompare';
import { newId, nowIso } from '../services/utils/ids';
import type { JobDescription, JobMatchResult } from '../types/models';

const MAX_UPLOAD_BYTES = 200 * 1024;

export function JobMatchingPage() {
  const jobs = useStored(() => repositories.jobs.list());
  const resumes = useStored(() => repositories.resumes.list());
  const profile = useStored(() => repositories.profile.get());
  const matches = useStored(() => repositories.matches.list());
  const [message, setMessage] = useTransientMessage();

  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [resumeId, setResumeId] = useState<string>('');
  const [form, setForm] = useState({ title: '', company: '', text: '', sourceUrl: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [coverLetter, setCoverLetter] = useState<string>('');

  const activeJob = jobs.find((j) => j.id === selectedJobId) ?? jobs[0] ?? null;
  const activeResumeId = resumeId || resumes[0]?.id || '';
  const activeResume = resumes.find((r) => r.id === activeResumeId) ?? null;

  const result: JobMatchResult | null = useMemo(() => {
    if (!activeJob || !activeResume) return null;
    const existing = matches
      .filter((m) => m.jobId === activeJob.id && m.resumeId === activeResume.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
    return existing ?? null;
  }, [matches, activeJob, activeResume]);

  const save = () => {
    const next: Record<string, string> = {};
    if (!form.title.trim()) next.title = 'Enter the job title.';
    if (form.text.trim().length < 80) next.text = 'Paste at least a few lines of the job description (80+ characters) so analysis is meaningful.';
    if (form.sourceUrl && !/^https?:\/\//i.test(form.sourceUrl)) next.sourceUrl = 'URL must start with http:// or https://';
    setErrors(next);
    if (Object.keys(next).length) return;

    const job: JobDescription = {
      id: newId(),
      title: form.title.trim(),
      company: form.company.trim(),
      text: form.text.trim(),
      sourceUrl: form.sourceUrl.trim(),
      createdAt: nowIso(),
    };
    repositories.jobs.upsert(job);
    setSelectedJobId(job.id);
    setForm({ title: '', company: '', text: '', sourceUrl: '' });
    setMessage('Job description saved.');
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (!/\.(txt|md)$/i.test(file.name)) {
      setErrors({ file: 'For now, upload a .txt or .md file. Paste PDF or Word content instead.' });
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setErrors({ file: 'File is larger than 200 KB. Paste the relevant section instead.' });
      return;
    }
    const text = await file.text();
    setForm((f) => ({ ...f, text, title: f.title || file.name.replace(/\.(txt|md)$/i, '') }));
    setErrors({});
    setMessage('File loaded into the form. Review it, then save.');
  };

  const runMatch = () => {
    if (!activeJob || !activeResume) return;
    const match = matchJob(activeJob, activeResume);
    repositories.matches.upsert(match);
    setCoverLetter('');
    setMessage('Match calculated with local rules.');
  };

  const deleteJob = (id: string) => {
    repositories.jobs.remove(id);
    setSelectedJobId(null);
    setMessage('Job removed.');
  };

  const generateCoverLetter = () => {
    if (!activeJob || !activeResume) return;
    setCoverLetter(buildCoverLetterDraft({ profile, resume: activeResume, job: activeJob, match: result ?? undefined }));
  };

  return (
    <>
      <PageHeader
        eyebrow="Modules C & Job Description Analysis"
        title="Job Matching"
        description="Compare a job description with your CV. Scores are calculated from visible rules, and nothing is added to your CV without your action."
      />

      <DemoNotice>
        <strong>Local keyword matching, not AI.</strong> Skills are detected from a fixed taxonomy and only count when they appear in your CV. The cover
        letter is a <strong>demo template</strong> built from facts already in your profile. Review every sentence before you send it.
      </DemoNotice>

      {message && <div role="status" className="mt-4 rounded-lg border border-brand-100 bg-brand-50 px-4 py-2.5 text-sm text-brand-600">{message}</div>}

      <div className="mt-6">
        <CvVacancyCompare />
      </div>

      <h2 className="mt-10 text-lg font-semibold text-navy-950">Saved job descriptions · skill-taxonomy matching</h2>

      <div className="mt-4 grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        {/* Left: add + list jobs */}
        <div className="space-y-6">
          <Card>
            <CardTitle>Add a job description</CardTitle>
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="job-title" label="Job title" error={errors.title}>
                  <Input id="job-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Project Engineer" />
                </Field>
                <Field id="job-company" label="Company (optional)">
                  <Input id="job-company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
                </Field>
              </div>
              <Field id="job-url" label="Job URL (optional)" error={errors.sourceUrl} hint="Saved for reference. Pages cannot be fetched automatically, so paste the text below.">
                <Input id="job-url" value={form.sourceUrl} onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })} placeholder="https://" />
              </Field>
              <Field id="job-text" label="Job description" error={errors.text}>
                <Textarea id="job-text" rows={8} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} placeholder="Paste the requirements and responsibilities here…" />
              </Field>
              <div className="flex flex-wrap items-center gap-3">
                <Button onClick={save}>Save job</Button>
                <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-medium text-navy-800 ring-1 ring-inset ring-slate-300 hover:bg-slate-50">
                  <Upload className="h-4 w-4" aria-hidden /> Upload .txt / .md
                  <input type="file" accept=".txt,.md,text/plain,text/markdown" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
                </label>
              </div>
              {errors.file && <p role="alert" className="text-xs text-rose-600">{errors.file}</p>}
            </div>
          </Card>

          <Card>
            <CardTitle>Saved jobs</CardTitle>
            {jobs.length === 0 ? (
              <EmptyState title="No jobs saved" description="Add a job description to start matching." />
            ) : (
              <ul className="space-y-2">
                {jobs.map((j) => (
                  <li key={j.id}>
                    <div className={`flex items-center gap-2 rounded-lg border p-3 ${activeJob?.id === j.id ? 'border-brand-200 bg-brand-50/60' : 'border-slate-200'}`}>
                      <button className="min-w-0 flex-1 text-left" onClick={() => setSelectedJobId(j.id)} aria-current={activeJob?.id === j.id ? 'true' : undefined}>
                        <p className="truncate text-sm font-medium text-navy-900">{j.title}</p>
                        <p className="truncate text-xs text-slate-500">{j.company || 'Company not specified'} · added {new Date(j.createdAt).toLocaleDateString()}</p>
                      </button>
                      <Button variant="ghost" size="sm" aria-label={`Delete ${j.title}`} onClick={() => deleteJob(j.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        {/* Right: match results */}
        <div className="min-w-0 space-y-6">
          {activeJob && resumes.length > 0 ? (
            <>
              <Card>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                  <Field id="match-resume" label="Compare against CV">
                    <Select id="match-resume" value={activeResumeId} onChange={(e) => setResumeId(e.target.value)}>
                      {resumes.map((r) => (
                        <option key={r.id} value={r.id}>{r.title}</option>
                      ))}
                    </Select>
                  </Field>
                  <Button onClick={runMatch}>Calculate match</Button>
                </div>
              </Card>

              {result ? (
                <>
                  <Card>
                    <CardTitle>Match results · {activeJob.title}</CardTitle>
                    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
                      <ScoreRing score={result.overall} size={130} label={`Overall match ${result.overall} out of 100`} />
                      <div className="w-full flex-1 space-y-4">
                        <SubScore label="Skills match" value={result.skillsMatch} weight="50%" note={`${result.matchedSkills.length} of ${result.matchedSkills.length + result.missingSkills.length} detected skills found in your CV`} />
                        <SubScore label="Experience match" value={result.experienceMatch} weight="35%" note={result.requiredYears === null ? 'No years requirement detected' : `Role asks for ${result.requiredYears}+ years; your CV shows about ${result.candidateYears}`} />
                        <SubScore label="Education match" value={result.educationMatch} weight="15%" note={result.educationRequirement ? `Requirement detected: “${result.educationRequirement}”` : 'No education requirement detected'} />
                        <p className="text-xs text-slate-500">Overall = 50% skills + 35% experience + 15% education. Calculated {new Date(result.createdAt).toLocaleString()}.</p>
                      </div>
                    </div>
                  </Card>

                  <div className="grid gap-6 md:grid-cols-2">
                    <Card>
                      <CardTitle>Matching skills</CardTitle>
                      {result.matchedSkills.length ? (
                        <div className="flex flex-wrap gap-1.5">{result.matchedSkills.map((s) => <Badge key={s} tone="success">{s}</Badge>)}</div>
                      ) : (
                        <p className="text-sm text-slate-500">No detected skills appear in this CV yet.</p>
                      )}
                    </Card>
                    <Card>
                      <CardTitle>Skills to develop</CardTitle>
                      <p className="mb-2 text-xs text-slate-500">Not in your CV. Do not claim these unless you have real evidence.</p>
                      {result.missingSkills.length ? (
                        <div className="flex flex-wrap gap-1.5">{result.missingSkills.map((s) => <Badge key={s} tone="warning">{s}</Badge>)}</div>
                      ) : (
                        <p className="text-sm text-slate-500">No gaps detected in the skills taxonomy.</p>
                      )}
                    </Card>
                  </div>

                  <Card>
                    <CardTitle>Recommended changes</CardTitle>
                    <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
                      {result.recommendedChanges.map((r) => <li key={r}>{r}</li>)}
                    </ul>
                  </Card>

                  <Card>
                    <CardTitle>Suggested keywords</CardTitle>
                    {result.suggestedKeywords.length ? (
                      <div className="flex flex-wrap gap-1.5">{result.suggestedKeywords.map((k) => <Badge key={k}>{k}</Badge>)}</div>
                    ) : (
                      <p className="text-sm text-slate-500">No additional keywords detected.</p>
                    )}
                  </Card>
                </>
              ) : (
                <EmptyState title="No match calculated yet" description="Choose a CV and calculate the match to see scores and recommended changes." />
              )}

              <Card>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <CardTitle>Cover letter draft <Badge tone="demo">Demo template</Badge></CardTitle>
                </div>
                <Button variant="secondary" onClick={generateCoverLetter}>Generate draft</Button>
                {coverLetter && (
                  <div className="mt-4 space-y-3">
                    <Textarea aria-label="Cover letter draft" rows={12} value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} />
                    <div className="flex flex-wrap items-center gap-2">
                      <Button variant="ghost" size="sm" onClick={() => navigator.clipboard?.writeText(coverLetter).then(() => setMessage('Copied to clipboard.'))}>
                        <Copy className="h-3.5 w-3.5" /> Copy
                      </Button>
                      <p className="text-xs text-slate-500">Edit freely. This draft uses only facts from your profile and CV.</p>
                    </div>
                  </div>
                )}
              </Card>
            </>
          ) : (
            <EmptyState title={resumes.length === 0 ? 'Create a CV first' : 'Save a job to begin'} description="Matching compares one job description with one CV." />
          )}
        </div>
      </div>
    </>
  );
}

function SubScore({ label, value, weight, note }: { label: string; value: number; weight: string; note: string }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="font-medium text-navy-900">{label} <span className="text-xs font-normal text-slate-500">({weight})</span></span>
        <span className="font-semibold text-navy-950">{value}</span>
      </div>
      <ProgressBar value={value} tone={scoreTone(value)} label={label} />
      <p className="mt-1 text-xs text-slate-500">{note}</p>
    </div>
  );
}

export default JobMatchingPage;
