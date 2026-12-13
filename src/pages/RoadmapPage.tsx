import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Flag, Map as MapIcon, Trash2 } from 'lucide-react';
import { Badge, Button, Card, CardTitle, DemoNotice, EmptyState, Field, Input, PageHeader, Select, Textarea } from '../components/ui';
import { useStored, useTransientMessage } from '../hooks/useStored';
import { repositories } from '../services/repositories';
import { LEVEL_LABELS, LEVEL_LADDER, buildRoadmap } from '../services/career/roadmapGenerator';
import { parseList } from '../services/cv/resumeFactory';
import type { CareerLevel, CareerRoadmap, Industry } from '../types/models';

const INDUSTRIES: { value: Industry; label: string }[] = [
  { value: 'construction', label: 'Construction' },
  { value: 'engineering', label: 'Engineering' },
  { value: 'technology', label: 'Technology' },
  { value: 'project-management', label: 'Project management' },
  { value: 'finance', label: 'Finance' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'education', label: 'Education' },
  { value: 'other', label: 'Other' },
];

export function RoadmapPage() {
  const profile = useStored(() => repositories.profile.get());
  const roadmaps = useStored(() => repositories.roadmaps.list());
  const [message, setMessage] = useTransientMessage();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    industry: profile.industry,
    currentLevel: profile.level as CareerLevel,
    currentRole: profile.currentRole,
    targetRole: profile.targetRole,
    objectives: '',
    existingSkills: '',
  });
  const [activeId, setActiveId] = useState<string | null>(null);
  const active: CareerRoadmap | null = useMemo(
    () => roadmaps.find((r) => r.id === activeId) ?? roadmaps[0] ?? null,
    [roadmaps, activeId],
  );

  const generate = () => {
    const next: Record<string, string> = {};
    if (!form.targetRole.trim()) next.targetRole = 'Enter the role you want to reach.';
    if (!form.currentRole.trim()) next.currentRole = 'Enter your current position (or “Student” / “Unemployed”).';
    setErrors(next);
    if (Object.keys(next).length) return;

    const roadmap = buildRoadmap({
      industry: form.industry,
      currentLevel: form.currentLevel,
      currentRole: form.currentRole.trim(),
      targetRole: form.targetRole.trim(),
      objectives: form.objectives.trim(),
      existingSkills: parseList(form.existingSkills),
    });
    repositories.roadmaps.upsert(roadmap);
    setActiveId(roadmap.id);
    setMessage('Roadmap generated from the demo template library.');
  };

  return (
    <>
      <PageHeader
        eyebrow="Module D · Career Development"
        title="Career Roadmap"
        description="Pick where you are and where you want to go. Get stages, competencies, certifications, projects and milestones."
      />

      <DemoNotice>
        <strong>Template-based roadmap (demo).</strong> Stages come from a built-in library for each industry and level. They are not AI-generated and
        are not personalised beyond the choices you make here. Check certifications and resources against your local requirements.
      </DemoNotice>

      {message && <div role="status" className="mt-4 rounded-lg border border-brand-100 bg-brand-50 px-4 py-2.5 text-sm text-brand-600">{message}</div>}

      <div className="mt-6 grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <Card className="h-fit">
          <CardTitle>Plan your path</CardTitle>
          <div className="space-y-4">
            <Field id="rm-industry" label="Industry">
              <Select id="rm-industry" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value as Industry })}>
                {INDUSTRIES.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}
              </Select>
            </Field>
            <Field id="rm-level" label="Current level">
              <Select id="rm-level" value={form.currentLevel} onChange={(e) => setForm({ ...form, currentLevel: e.target.value as CareerLevel })}>
                {LEVEL_LADDER.map((l) => <option key={l} value={l}>{LEVEL_LABELS[l]}</option>)}
              </Select>
            </Field>
            <Field id="rm-current" label="Current position" error={errors.currentRole}>
              <Input id="rm-current" value={form.currentRole} onChange={(e) => setForm({ ...form, currentRole: e.target.value })} />
            </Field>
            <Field id="rm-target" label="Target position" error={errors.targetRole} hint="Words like “Senior”, “Lead”, “Manager” or “Director” set the destination level.">
              <Input id="rm-target" value={form.targetRole} onChange={(e) => setForm({ ...form, targetRole: e.target.value })} placeholder="e.g. Senior Project Engineer" />
            </Field>
            <Field id="rm-skills" label="Skills you already have" hint="Comma separated. Matching skills are marked so you can focus on gaps.">
              <Textarea id="rm-skills" rows={3} value={form.existingSkills} onChange={(e) => setForm({ ...form, existingSkills: e.target.value })} />
            </Field>
            <Field id="rm-objectives" label="Career objectives">
              <Textarea id="rm-objectives" rows={3} value={form.objectives} onChange={(e) => setForm({ ...form, objectives: e.target.value })} placeholder="What do you want from the next 2–3 years?" />
            </Field>
            <Button className="w-full" onClick={generate}>Generate roadmap</Button>
          </div>
        </Card>

        <div className="min-w-0 space-y-6">
          {roadmaps.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {roadmaps.map((r) => (
                <button key={r.id} onClick={() => setActiveId(r.id)} className={`rounded-full px-3 py-1.5 text-xs font-medium ${active?.id === r.id ? 'bg-navy-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>
                  {r.currentRole} → {r.targetRole}
                </button>
              ))}
            </div>
          )}

          {!active ? (
            <EmptyState title="No roadmap yet" description="Generate one to see stages and milestones for your path." />
          ) : (
            <>
              <Card>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">{INDUSTRIES.find((i) => i.value === active.industry)?.label}</p>
                    <h2 className="mt-1 text-xl font-semibold text-navy-950">{active.currentRole} <ArrowRight className="mx-1 inline h-4 w-4 text-slate-400" /> {active.targetRole}</h2>
                    {active.objectives && <p className="mt-2 text-sm text-slate-600">{active.objectives}</p>}
                  </div>
                  <div className="flex gap-2">
                    <Badge tone="demo">Template</Badge>
                    <Button variant="ghost" size="sm" onClick={() => { repositories.roadmaps.remove(active.id); setActiveId(null); setMessage('Roadmap removed.'); }}>
                      <Trash2 className="h-4 w-4" /> Remove
                    </Button>
                  </div>
                </div>
              </Card>

              <ol className="relative space-y-5 border-l-2 border-brand-100 pl-6">
                {active.stages.map((stage, i) => (
                  <li key={`${stage.level}-${i}`} className="relative">
                    <span className="absolute -left-[33px] top-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-600 ring-4 ring-white" aria-hidden />
                    <Card>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Stage {i + 1} · {LEVEL_LABELS[stage.level]}</p>
                      <h3 className="mt-1 text-lg font-semibold text-navy-950">{stage.title}</h3>
                      <p className="mt-1 text-sm text-slate-600">{stage.summary}</p>

                      <div className="mt-5 grid gap-5 md:grid-cols-2">
                        <Block title="Core competencies" items={stage.competencies} />
                        <Block title="Technical skills" items={stage.technicalSkills} />
                        <Block title="Soft skills" items={stage.softSkills} />
                        <Block title="Recommended software" items={stage.software} />
                        <Block title="Certifications to consider" items={stage.certifications} />
                        <Block title="Practical projects" items={stage.projects} icon={<MapIcon className="h-3.5 w-3.5" />} />
                      </div>

                      <div className="mt-5 border-t border-slate-100 pt-4">
                        <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-700"><Flag className="h-3.5 w-3.5 text-brand-600" /> Milestones</p>
                        <ul className="space-y-1.5 text-sm text-slate-700">
                          {stage.milestones.map((m) => <li key={m} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />{m}</li>)}
                        </ul>
                      </div>

                      <div className="mt-4">
                        <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-700"><BookOpen className="h-3.5 w-3.5 text-brand-600" /> Learning resources</p>
                        <ul className="space-y-1 text-sm">
                          {stage.resources.map((r) => (
                            <li key={r.url}>
                              <a href={r.url} target="_blank" rel="noreferrer noopener" className="text-brand-600 underline underline-offset-2 hover:text-brand-500">{r.label}</a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </Card>
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
      </div>
    </>
  );
}

function Block({ title, items, icon }: { title: string; items: string[]; icon?: ReactNode }) {
  return (
    <div>
      <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-700">{icon}{title}</p>
      <ul className="flex flex-wrap gap-1.5">
        {items.map((i) => <li key={i} className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700">{i}</li>)}
      </ul>
    </div>
  );
}
