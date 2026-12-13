import { useState } from 'react';
import { Download, Plus, Save, Trash2 } from 'lucide-react';
import { Badge, Button, Card, CardTitle, DemoNotice, Field, Input, PageHeader, Textarea, Toggle } from '../components/ui';
import { useStored, useTransientMessage } from '../hooks/useStored';
import { repositories } from '../services/repositories';
import { downloadPortfolioHtml } from '../services/export/portfolioExport';
import { parseList } from '../services/cv/resumeFactory';
import { newId, nowIso } from '../services/utils/ids';
import type { Portfolio } from '../types/models';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function PortfolioPage() {
  const saved = useStored(() => repositories.portfolio.get());
  const profile = useStored(() => repositories.profile.get());
  const [draft, setDraft] = useState<Portfolio>(saved);
  const [dirty, setDirty] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useTransientMessage();
  const [skillsText, setSkillsText] = useState(saved.skills.join(', '));
  const [certsText, setCertsText] = useState(saved.certifications.join(', '));

  const update = (patch: Partial<Portfolio>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setDirty(true);
  };

  const save = () => {
    const next: Record<string, string> = {};
    if (!SLUG_PATTERN.test(draft.slug)) next.slug = 'Use lowercase letters, numbers and single hyphens (e.g. aysel-karimova).';
    draft.links.forEach((l, i) => {
      if (l.url && !/^https?:\/\//i.test(l.url)) next[`link-${i}`] = 'Links must start with https://';
    });
    setErrors(next);
    if (Object.keys(next).length) {
      setMessage('Fix the highlighted fields before saving.');
      return;
    }
    const finalDraft: Portfolio = { ...draft, skills: parseList(skillsText), certifications: parseList(certsText), updatedAt: nowIso() };
    repositories.portfolio.set(finalDraft);
    setDraft(finalDraft);
    setDirty(false);
    setMessage('Portfolio saved in this browser.');
  };

  return (
    <>
      <PageHeader
        eyebrow="Module F · Career Development"
        title="Career Portfolio"
        description="Build a professional profile you can share. Export it as a single HTML page."
        actions={
          <>
            <Button variant="secondary" onClick={() => downloadPortfolioHtml(saved, profile)}>
              <Download className="h-4 w-4" /> Export HTML
            </Button>
            <Button onClick={save} disabled={!dirty}>
              <Save className="h-4 w-4" /> Save
            </Button>
          </>
        }
      />

      <DemoNotice>
        <strong>No hosted public profile in this version.</strong> TalentIQ cannot publish a live URL without a server. Export the portfolio as an HTML file
        and upload it to any static host you control. Sample content is labelled as demo data where it appears.
      </DemoNotice>

      {message && <div role="status" className="mt-4 rounded-lg border border-brand-100 bg-brand-50 px-4 py-2.5 text-sm text-brand-600">{message}</div>}

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Card>
            <CardTitle>Visibility</CardTitle>
            <Toggle id="pf-public" label="Mark portfolio as ready to share" checked={draft.isPublic} onChange={(v) => update({ isPublic: v })} />
            <p className="mt-2 text-xs text-slate-500">This flag is stored with your data. It does not make anything public by itself.</p>
            <div className="mt-4">
              <Field id="pf-slug" label="Profile slug" error={errors.slug} hint="Used as the file name when you export.">
                <Input id="pf-slug" value={draft.slug} onChange={(e) => update({ slug: e.target.value.toLowerCase() })} />
              </Field>
            </div>
          </Card>

          <Card>
            <CardTitle>Headline & bio</CardTitle>
            <div className="space-y-4">
              <Field id="pf-headline" label="Professional headline">
                <Input id="pf-headline" value={draft.headline} onChange={(e) => update({ headline: e.target.value })} />
              </Field>
              <Field id="pf-bio" label="Biography">
                <Textarea id="pf-bio" rows={5} value={draft.bio} onChange={(e) => update({ bio: e.target.value })} />
              </Field>
            </div>
          </Card>

          <Card>
            <CardTitle>Skills & certifications</CardTitle>
            <div className="space-y-4">
              <Field id="pf-skills" label="Skills (comma separated)">
                <Textarea id="pf-skills" rows={2} value={skillsText} onChange={(e) => { setSkillsText(e.target.value); setDirty(true); }} />
              </Field>
              <Field id="pf-certs" label="Certifications (comma separated)">
                <Textarea id="pf-certs" rows={2} value={certsText} onChange={(e) => { setCertsText(e.target.value); setDirty(true); }} />
              </Field>
            </div>
          </Card>

          <Card>
            <CardTitle>Achievements</CardTitle>
            <div className="space-y-2">
              {draft.achievements.map((a, i) => (
                <div key={i} className="flex gap-2">
                  <Textarea aria-label={`Achievement ${i + 1}`} rows={2} value={a} onChange={(e) => update({ achievements: draft.achievements.map((x, j) => (j === i ? e.target.value : x)) })} />
                  <Button variant="ghost" size="sm" aria-label="Remove achievement" onClick={() => update({ achievements: draft.achievements.filter((_, j) => j !== i) })}><Trash2 className="h-4 w-4" /></Button>
                </div>
              ))}
              <Button variant="secondary" size="sm" onClick={() => update({ achievements: [...draft.achievements, ''] })}><Plus className="h-3.5 w-3.5" /> Add achievement</Button>
            </div>
          </Card>

          <Card>
            <CardTitle>Projects & links</CardTitle>
            <div className="space-y-4">
              {draft.projects.map((p, i) => (
                <div key={p.id} className="space-y-2 rounded-lg border border-slate-200 p-3">
                  <Input aria-label={`Project ${i + 1} name`} value={p.name} onChange={(e) => update({ projects: draft.projects.map((x) => (x.id === p.id ? { ...x, name: e.target.value } : x)) })} placeholder="Project name" />
                  <Textarea aria-label={`Project ${i + 1} description`} rows={2} value={p.description} onChange={(e) => update({ projects: draft.projects.map((x) => (x.id === p.id ? { ...x, description: e.target.value } : x)) })} placeholder="What you did and the result" />
                  <div className="flex justify-end"><Button variant="ghost" size="sm" onClick={() => update({ projects: draft.projects.filter((x) => x.id !== p.id) })}><Trash2 className="h-3.5 w-3.5" /> Remove</Button></div>
                </div>
              ))}
              <Button variant="secondary" size="sm" onClick={() => update({ projects: [...draft.projects, { id: newId(), name: '', description: '', url: '' }] })}><Plus className="h-3.5 w-3.5" /> Add project</Button>
              <div className="space-y-2 pt-2">
                {draft.links.map((l, i) => (
                  <div key={l.id} className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
                    <Input aria-label={`Link ${i + 1} label`} value={l.label} onChange={(e) => update({ links: draft.links.map((x) => (x.id === l.id ? { ...x, label: e.target.value } : x)) })} placeholder="Label" />
                    <Field id={`link-${i}`} label="" error={errors[`link-${i}`]}>
                      <Input id={`link-${i}`} aria-label={`Link ${i + 1} URL`} value={l.url} onChange={(e) => update({ links: draft.links.map((x) => (x.id === l.id ? { ...x, url: e.target.value } : x)) })} placeholder="https://" />
                    </Field>
                    <Button variant="ghost" size="sm" aria-label="Remove link" onClick={() => update({ links: draft.links.filter((x) => x.id !== l.id) })}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                ))}
                <Button variant="secondary" size="sm" onClick={() => update({ links: [...draft.links, { id: newId(), label: '', url: '' }] })}><Plus className="h-3.5 w-3.5" /> Add link</Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Live preview */}
        <aside className="xl:sticky xl:top-24 xl:h-fit">
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <CardTitle>Preview</CardTitle>
              {draft.isPublic ? <Badge tone="success">Ready to share</Badge> : <Badge>Private</Badge>}
            </div>
            <div className="rounded-xl bg-navy-900 p-6 text-white">
              <p className="text-xl font-semibold">{profile.fullName}</p>
              <p className="mt-1 text-sm text-brand-100">{draft.headline}</p>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">{draft.bio}</p>
            </div>
            {draft.skills.length > 0 && (
              <div className="mt-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Skills</p>
                <div className="flex flex-wrap gap-1.5">{parseList(skillsText).map((s) => <Badge key={s}>{s}</Badge>)}</div>
              </div>
            )}
            {draft.achievements.filter(Boolean).length > 0 && (
              <div className="mt-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Achievements</p>
                <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">{draft.achievements.filter(Boolean).map((a) => <li key={a}>{a}</li>)}</ul>
              </div>
            )}
            <p className="mt-6 text-xs text-slate-500">Private fields such as contact details are not added to the export unless you include them in the bio.</p>
          </Card>
        </aside>
      </div>
    </>
  );
}

export default PortfolioPage;
