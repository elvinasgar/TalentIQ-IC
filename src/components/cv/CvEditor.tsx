import { useState } from 'react';
import { Plus, Trash2, Wand2 } from 'lucide-react';
import type { Resume, ResumeTemplate } from '../../types/models';
import { Button, Card, CardTitle, Field, Input, Select, Textarea, Badge } from '../ui';
import { TEMPLATE_INFO, emptyEducation, emptyExperience, parseList } from '../../services/cv/resumeFactory';
import { suggestBulletRewrite } from '../../services/cv/writingAssistant';

interface Props {
  draft: Resume;
  errors: Record<string, string>;
  onChange: (next: Resume) => void;
}

export type EditorSection = 'personal' | 'summary' | 'experience' | 'education' | 'skills' | 'extras' | 'settings';

export const EDITOR_SECTIONS: { id: EditorSection; label: string }[] = [
  { id: 'settings', label: 'Setup' },
  { id: 'personal', label: 'Contact' },
  { id: 'summary', label: 'Summary' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'extras', label: 'Certs & Projects' },
];

export function CvEditor({ draft, errors, onChange }: Props) {
  const [section, setSection] = useState<EditorSection>('settings');
  const set = (patch: Partial<Resume>) => onChange({ ...draft, ...patch });
  const setPersonal = (key: keyof Resume['personal'], value: string) => set({ personal: { ...draft.personal, [key]: value } });

  return (
    <div className="space-y-4">
      {/* Section tabs: scrollable on mobile */}
      <div role="tablist" aria-label="CV sections" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
        {EDITOR_SECTIONS.map((s) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={section === s.id}
            onClick={() => setSection(s.id)}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              section === s.id ? 'bg-navy-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:text-navy-900'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {section === 'settings' && (
        <Card>
          <CardTitle>CV setup</CardTitle>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="cv-title" label="CV name" error={errors.title} hint="Used to find this version later.">
              <Input id="cv-title" value={draft.title} onChange={(e) => set({ title: e.target.value })} />
            </Field>
            <Field id="cv-target" label="Target role" hint="Used for summary and keyword checks.">
              <Input id="cv-target" value={draft.targetRole} placeholder="e.g. Project Engineer" onChange={(e) => set({ targetRole: e.target.value })} />
            </Field>
            <Field id="cv-template" label="Template" hint={TEMPLATE_INFO[draft.template].description}>
              <Select id="cv-template" value={draft.template} onChange={(e) => set({ template: e.target.value as ResumeTemplate })}>
                {(Object.keys(TEMPLATE_INFO) as ResumeTemplate[]).map((t) => (
                  <option key={t} value={t}>
                    {TEMPLATE_INFO[t].label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field id="cv-language" label="CV language" hint="Multilingual wording is not auto-translated in this demo; write your text in the chosen language.">
              <Select id="cv-language" value={draft.language} onChange={(e) => set({ language: e.target.value as Resume['language'] })}>
                <option value="en">English</option>
                <option value="az">Azərbaycanca</option>
                <option value="tr">Türkçe</option>
                <option value="ru">Русский</option>
              </Select>
            </Field>
          </div>
        </Card>
      )}

      {section === 'personal' && (
        <Card>
          <CardTitle>Contact details</CardTitle>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="p-name" label="Full name" error={errors['personal.fullName']}>
              <Input id="p-name" value={draft.personal.fullName} onChange={(e) => setPersonal('fullName', e.target.value)} />
            </Field>
            <Field id="p-headline" label="Headline">
              <Input id="p-headline" value={draft.personal.headline} placeholder="e.g. Civil Engineer | Site Coordination" onChange={(e) => setPersonal('headline', e.target.value)} />
            </Field>
            <Field id="p-email" label="Email" error={errors['personal.email']}>
              <Input id="p-email" type="email" value={draft.personal.email} onChange={(e) => setPersonal('email', e.target.value)} />
            </Field>
            <Field id="p-phone" label="Phone">
              <Input id="p-phone" type="tel" value={draft.personal.phone} onChange={(e) => setPersonal('phone', e.target.value)} />
            </Field>
            <Field id="p-location" label="Location">
              <Input id="p-location" value={draft.personal.location} onChange={(e) => setPersonal('location', e.target.value)} />
            </Field>
            <Field id="p-linkedin" label="LinkedIn" error={errors['personal.linkedin']}>
              <Input id="p-linkedin" value={draft.personal.linkedin} onChange={(e) => setPersonal('linkedin', e.target.value)} />
            </Field>
          </div>
        </Card>
      )}

      {section === 'summary' && (
        <Card>
          <CardTitle>Professional summary</CardTitle>
          <Field id="summary" label="Summary" hint={`${draft.summary.trim() ? draft.summary.trim().split(/\s+/).length : 0} words · aim for 30–80`}>
            <Textarea id="summary" rows={6} value={draft.summary} onChange={(e) => set({ summary: e.target.value })} />
          </Field>
          <p className="mt-3 text-xs text-slate-500">
            Write only what is true about your experience. TalentIQ never adds claims on your behalf.
          </p>
        </Card>
      )}

      {section === 'experience' && (
        <div className="space-y-4">
          {draft.experience.map((exp, i) => (
            <Card key={exp.id}>
              <div className="mb-4 flex items-center justify-between">
                <CardTitle>Role {i + 1}</CardTitle>
                <Button variant="ghost" size="sm" aria-label={`Remove role ${i + 1}`} onClick={() => set({ experience: draft.experience.filter((e) => e.id !== exp.id) })}>
                  <Trash2 className="h-4 w-4" /> Remove
                </Button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id={`exp-role-${i}`} label="Job title">
                  <Input id={`exp-role-${i}`} value={exp.role} onChange={(e) => updateExp(i, { role: e.target.value })} />
                </Field>
                <Field id={`exp-company-${i}`} label="Company">
                  <Input id={`exp-company-${i}`} value={exp.company} onChange={(e) => updateExp(i, { company: e.target.value })} />
                </Field>
                <Field id={`exp-location-${i}`} label="Location">
                  <Input id={`exp-location-${i}`} value={exp.location} onChange={(e) => updateExp(i, { location: e.target.value })} />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field id={`exp-start-${i}`} label="Start (YYYY-MM)" error={errors[`experience.${i}.startDate`]}>
                    <Input id={`exp-start-${i}`} placeholder="2024-03" value={exp.startDate} onChange={(e) => updateExp(i, { startDate: e.target.value })} />
                  </Field>
                  <Field id={`exp-end-${i}`} label="End" error={errors[`experience.${i}.endDate`]}>
                    <Input id={`exp-end-${i}`} placeholder="Present" value={exp.endDate} onChange={(e) => updateExp(i, { endDate: e.target.value })} />
                  </Field>
                </div>
              </div>
              <div className="mt-4 space-y-3">
                <p className="text-xs font-medium text-slate-700">Achievements & responsibilities</p>
                {exp.bullets.map((b, bi) => (
                  <BulletRow
                    key={bi}
                    value={b}
                    label={`Bullet ${bi + 1} for role ${i + 1}`}
                    onChange={(v) => updateExp(i, { bullets: exp.bullets.map((x, j) => (j === bi ? v : x)) })}
                    onRemove={() => updateExp(i, { bullets: exp.bullets.filter((_, j) => j !== bi) })}
                  />
                ))}
                <Button variant="secondary" size="sm" onClick={() => updateExp(i, { bullets: [...exp.bullets, ''] })}>
                  <Plus className="h-3.5 w-3.5" /> Add bullet
                </Button>
              </div>
            </Card>
          ))}
          <Button variant="secondary" onClick={() => set({ experience: [...draft.experience, emptyExperience()] })}>
            <Plus className="h-4 w-4" /> Add role
          </Button>
        </div>
      )}

      {section === 'education' && (
        <div className="space-y-4">
          {draft.education.map((ed, i) => (
            <Card key={ed.id}>
              <div className="mb-4 flex items-center justify-between">
                <CardTitle>Education {i + 1}</CardTitle>
                <Button variant="ghost" size="sm" aria-label={`Remove education ${i + 1}`} onClick={() => set({ education: draft.education.filter((e) => e.id !== ed.id) })}>
                  <Trash2 className="h-4 w-4" /> Remove
                </Button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id={`ed-inst-${i}`} label="Institution">
                  <Input id={`ed-inst-${i}`} value={ed.institution} onChange={(e) => updateEd(i, { institution: e.target.value })} />
                </Field>
                <Field id={`ed-degree-${i}`} label="Degree">
                  <Input id={`ed-degree-${i}`} value={ed.degree} onChange={(e) => updateEd(i, { degree: e.target.value })} />
                </Field>
                <Field id={`ed-field-${i}`} label="Field of study">
                  <Input id={`ed-field-${i}`} value={ed.field} onChange={(e) => updateEd(i, { field: e.target.value })} />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field id={`ed-start-${i}`} label="From">
                    <Input id={`ed-start-${i}`} value={ed.startYear} onChange={(e) => updateEd(i, { startYear: e.target.value })} />
                  </Field>
                  <Field id={`ed-end-${i}`} label="To">
                    <Input id={`ed-end-${i}`} value={ed.endYear} onChange={(e) => updateEd(i, { endYear: e.target.value })} />
                  </Field>
                </div>
              </div>
              <div className="mt-4">
                <Field id={`ed-details-${i}`} label="Details (optional)">
                  <Textarea id={`ed-details-${i}`} rows={2} value={ed.details} onChange={(e) => updateEd(i, { details: e.target.value })} />
                </Field>
              </div>
            </Card>
          ))}
          <Button variant="secondary" onClick={() => set({ education: [...draft.education, emptyEducation()] })}>
            <Plus className="h-4 w-4" /> Add education
          </Button>
        </div>
      )}

      {section === 'skills' && (
        <Card>
          <CardTitle>Skills</CardTitle>
          <Field id="skills" label="Skills (comma or new line separated)" hint={`${draft.skills.length} skills. Keep to 5–12 relevant skills you can evidence.`}>
            <Textarea
              id="skills"
              rows={5}
              defaultValue={draft.skills.join(', ')}
              key={draft.id}
              onBlur={(e) => set({ skills: parseList(e.target.value) })}
            />
          </Field>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {draft.skills.map((s) => (
              <Badge key={s}>{s}</Badge>
            ))}
          </div>
        </Card>
      )}

      {section === 'extras' && (
        <div className="space-y-4">
          <Card>
            <CardTitle>Certifications</CardTitle>
            <Field id="certs" label="Certifications (comma or new line separated)">
              <Textarea
                id="certs"
                rows={3}
                defaultValue={draft.certifications.join(', ')}
                key={`c-${draft.id}`}
                onBlur={(e) => set({ certifications: parseList(e.target.value) })}
              />
            </Field>
          </Card>
          <Card>
            <CardTitle>Projects</CardTitle>
            <div className="space-y-4">
              {draft.projects.map((p, i) => (
                <div key={p.id} className="grid gap-3 rounded-lg border border-slate-200 p-4 sm:grid-cols-2">
                  <Field id={`pj-name-${i}`} label="Project name">
                    <Input id={`pj-name-${i}`} value={p.name} onChange={(e) => set({ projects: draft.projects.map((x) => (x.id === p.id ? { ...x, name: e.target.value } : x)) })} />
                  </Field>
                  <Field id={`pj-role-${i}`} label="Your role">
                    <Input id={`pj-role-${i}`} value={p.role} onChange={(e) => set({ projects: draft.projects.map((x) => (x.id === p.id ? { ...x, role: e.target.value } : x)) })} />
                  </Field>
                  <div className="sm:col-span-2">
                    <Field id={`pj-desc-${i}`} label="Description">
                      <Textarea id={`pj-desc-${i}`} rows={2} value={p.description} onChange={(e) => set({ projects: draft.projects.map((x) => (x.id === p.id ? { ...x, description: e.target.value } : x)) })} />
                    </Field>
                  </div>
                  <div className="sm:col-span-2 flex justify-end">
                    <Button variant="ghost" size="sm" onClick={() => set({ projects: draft.projects.filter((x) => x.id !== p.id) })}>
                      <Trash2 className="h-4 w-4" /> Remove project
                    </Button>
                  </div>
                </div>
              ))}
              <Button
                variant="secondary"
                onClick={() =>
                  set({
                    projects: [
                      ...draft.projects,
                      { id: crypto.randomUUID(), name: '', role: '', description: '', url: '', tags: [] },
                    ],
                  })
                }
              >
                <Plus className="h-4 w-4" /> Add project
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );

  function updateExp(index: number, patch: Partial<Resume['experience'][number]>) {
    set({ experience: draft.experience.map((e, i) => (i === index ? { ...e, ...patch } : e)) });
  }
  function updateEd(index: number, patch: Partial<Resume['education'][number]>) {
    set({ education: draft.education.map((e, i) => (i === index ? { ...e, ...patch } : e)) });
  }
}

/** One achievement bullet with a local, rule-based wording suggestion (not AI). */
function BulletRow({ value, label, onChange, onRemove }: { value: string; label: string; onChange: (v: string) => void; onRemove: () => void }) {
  const suggestion = suggestBulletRewrite(value);
  return (
    <div className="space-y-1.5">
      <div className="flex gap-2">
        <Textarea aria-label={label} rows={2} value={value} onChange={(e) => onChange(e.target.value)} className="min-h-0" />
        <Button variant="ghost" size="sm" aria-label="Remove bullet" onClick={onRemove} className="self-start">
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      {suggestion && (
        <div className="flex items-start gap-2 rounded-md bg-teal-50 px-3 py-2 text-xs text-teal-900">
          <Wand2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          <p>
            <span className="font-semibold">Rule-based tip (not AI):</span> {suggestion.tip}
            {suggestion.starter && (
              <button className="ml-1 font-semibold underline underline-offset-2" onClick={() => onChange(suggestion.starter!)}>
                Apply starter
              </button>
            )}
          </p>
        </div>
      )}
    </div>
  );
}
