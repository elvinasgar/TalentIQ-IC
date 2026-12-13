import { useState } from 'react';
import { Download, RotateCcw, Save, ShieldAlert } from 'lucide-react';
import { Badge, Button, Card, CardTitle, DemoNotice, Field, Input, PageHeader, Select, Textarea } from '../components/ui';
import { useStored, useTransientMessage } from '../hooks/useStored';
import { repositories, resetAllData, deleteAllUserData } from '../services/repositories';
import { getAIStatus } from '../services/ai/aiGateway';
import { LEVEL_LABELS, LEVEL_LADDER } from '../services/career/roadmapGenerator';
import { TEMPLATE_INFO } from '../services/cv/resumeFactory';
import { STORAGE_KEYS } from '../services/storage/storageAdapter';
import { nowIso } from '../services/utils/ids';
import type { Industry, Profile, Preferences, ResumeTemplate } from '../types/models';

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

export function SettingsPage() {
  const savedProfile = useStored(() => repositories.profile.get());
  const savedPrefs = useStored(() => repositories.preferences.get());
  const [profile, setProfile] = useState<Profile>(savedProfile);
  const [prefs, setPrefs] = useState<Preferences>(savedPrefs);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useTransientMessage();
  const ai = getAIStatus();

  const setP = (patch: Partial<Profile>) => setProfile((p) => ({ ...p, ...patch }));

  const saveProfile = () => {
    const next: Record<string, string> = {};
    if (!profile.fullName.trim()) next.fullName = 'Name is required.';
    if (profile.email && !/^\S+@\S+\.\S+$/.test(profile.email)) next.email = 'Enter a valid email address.';
    setErrors(next);
    if (Object.keys(next).length) return;
    repositories.profile.set({ ...profile, updatedAt: nowIso() });
    setMessage('Profile saved.');
  };

  const savePrefs = () => {
    repositories.preferences.set(prefs);
    setMessage('Preferences saved.');
  };

  const exportData = () => {
    const payload: Record<string, unknown> = { exportedAt: nowIso(), app: 'TalentIQ by IndustrCons (frontend MVP)' };
    Object.values(STORAGE_KEYS).forEach((key) => {
      const raw = window.localStorage.getItem(`talentiq:v1:${key}`);
      payload[key] = raw ? JSON.parse(raw) : null;
    });
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'talentiq-data-export.json';
    a.click();
    URL.revokeObjectURL(url);
    setMessage('Export downloaded.');
  };

  const resetDemo = () => {
    if (!window.confirm('Reset all data to the demo examples? Your own CVs, jobs and applications will be replaced.')) return;
    resetAllData();
    setMessage('Demo data restored.');
  };

  const deleteEverything = () => {
    if (!window.confirm('Delete all TalentIQ data stored in this browser? This cannot be undone.')) return;
    deleteAllUserData();
    setMessage('All local data deleted. Refresh to start again.');
  };

  return (
    <>
      <PageHeader eyebrow="Account" title="Settings" description="Profile, preferences and your data. Everything stays in this browser." />

      <DemoNotice>No login or account system is active in this version. Your profile is saved locally, so use the export option to keep a backup.</DemoNotice>

      {message && <div role="status" className="mt-4 rounded-lg border border-brand-100 bg-brand-50 px-4 py-2.5 text-sm text-brand-600">{message}</div>}

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <CardTitle>Profile</CardTitle>
              <Button size="sm" onClick={saveProfile}><Save className="h-3.5 w-3.5" /> Save profile</Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="s-name" label="Full name" error={errors.fullName}>
                <Input id="s-name" value={profile.fullName} onChange={(e) => setP({ fullName: e.target.value })} />
              </Field>
              <Field id="s-headline" label="Headline">
                <Input id="s-headline" value={profile.headline} onChange={(e) => setP({ headline: e.target.value })} />
              </Field>
              <Field id="s-email" label="Email" error={errors.email}>
                <Input id="s-email" type="email" value={profile.email} onChange={(e) => setP({ email: e.target.value })} />
              </Field>
              <Field id="s-phone" label="Phone">
                <Input id="s-phone" value={profile.phone} onChange={(e) => setP({ phone: e.target.value })} />
              </Field>
              <Field id="s-location" label="Location">
                <Input id="s-location" value={profile.location} onChange={(e) => setP({ location: e.target.value })} />
              </Field>
              <Field id="s-linkedin" label="LinkedIn">
                <Input id="s-linkedin" value={profile.linkedin} onChange={(e) => setP({ linkedin: e.target.value })} />
              </Field>
              <Field id="s-industry" label="Industry">
                <Select id="s-industry" value={profile.industry} onChange={(e) => setP({ industry: e.target.value as Industry })}>
                  {INDUSTRIES.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}
                </Select>
              </Field>
              <Field id="s-level" label="Career level">
                <Select id="s-level" value={profile.level} onChange={(e) => setP({ level: e.target.value as Profile['level'] })}>
                  {LEVEL_LADDER.map((l) => <option key={l} value={l}>{LEVEL_LABELS[l]}</option>)}
                </Select>
              </Field>
              <Field id="s-current" label="Current role">
                <Input id="s-current" value={profile.currentRole} onChange={(e) => setP({ currentRole: e.target.value })} />
              </Field>
              <Field id="s-target" label="Target role">
                <Input id="s-target" value={profile.targetRole} onChange={(e) => setP({ targetRole: e.target.value })} />
              </Field>
              <div className="sm:col-span-2">
                <Field id="s-bio" label="Short bio">
                  <Textarea id="s-bio" rows={4} value={profile.bio} onChange={(e) => setP({ bio: e.target.value })} />
                </Field>
              </div>
            </div>
          </Card>

          <Card>
            <div className="mb-4 flex items-center justify-between">
              <CardTitle>Preferences</CardTitle>
              <Button size="sm" onClick={savePrefs}><Save className="h-3.5 w-3.5" /> Save preferences</Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="pr-template" label="Default CV template" hint="Used when you create a new CV.">
                <Select id="pr-template" value={prefs.defaultTemplate} onChange={(e) => setPrefs({ ...prefs, defaultTemplate: e.target.value as ResumeTemplate })}>
                  {(Object.keys(TEMPLATE_INFO) as ResumeTemplate[]).map((t) => <option key={t} value={t}>{TEMPLATE_INFO[t].label}</option>)}
                </Select>
              </Field>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardTitle>AI service</CardTitle>
            <div className="flex items-center gap-2">
              <Badge tone={ai.mode === 'demo' ? 'demo' : 'success'}>{ai.label}</Badge>
            </div>
            <p className="mt-3 text-sm text-slate-600">{ai.description}</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-slate-50 p-3"><dt className="text-xs text-slate-500">AI requests today</dt><dd className="font-semibold text-navy-950">{ai.usedToday} / {ai.dailyLimit}</dd></div>
              <div className="rounded-lg bg-slate-50 p-3"><dt className="text-xs text-slate-500">Rule-based analysis</dt><dd className="font-semibold text-navy-950">Always available</dd></div>
            </dl>
            <p className="mt-4 text-xs text-slate-500">
              API keys are never stored in this app. An AI service must run on a server, and the app only sends it requests through a URL set by the
              operator.
            </p>
          </Card>

          <Card>
            <CardTitle>Your data</CardTitle>
            <div className="space-y-3">
              <Button variant="secondary" className="w-full" onClick={exportData}><Download className="h-4 w-4" /> Export all data (JSON)</Button>
              <Button variant="secondary" className="w-full" onClick={resetDemo}><RotateCcw className="h-4 w-4" /> Reset to demo examples</Button>
              <div className="rounded-lg border border-rose-200 bg-rose-50/50 p-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-rose-700"><ShieldAlert className="h-4 w-4" /> Delete all local data</p>
                <p className="mt-1 text-xs text-slate-600">Removes every CV, job, application, portfolio and setting stored in this browser.</p>
                <Button variant="danger" size="sm" className="mt-3" onClick={deleteEverything}>Delete my data</Button>
              </div>
            </div>
          </Card>

          <Card>
            <CardTitle>Privacy</CardTitle>
            <ul className="list-disc space-y-2 pl-5 text-sm text-slate-600">
              <li>Data is stored in this browser’s local storage and is not uploaded.</li>
              <li>Uploaded files are read in the browser only.</li>
              <li>No CV is used to train any model.</li>
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}

export default SettingsPage;
