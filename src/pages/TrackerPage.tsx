import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, LayoutGrid, List, Plus, Search, Trash2, X } from 'lucide-react';
import { Badge, Button, Card, DemoNotice, EmptyState, Field, Input, PageHeader, Select, Textarea } from '../components/ui';
import { useStored, useTransientMessage } from '../hooks/useStored';
import { repositories } from '../services/repositories';
import { newId, nowIso, todayIso } from '../services/utils/ids';
import type { Application, ApplicationStatus } from '../types/models';

export const STATUS_ORDER: { value: ApplicationStatus; label: string; tone: 'neutral' | 'brand' | 'success' | 'warning' | 'danger' }[] = [
  { value: 'saved', label: 'Saved', tone: 'neutral' },
  { value: 'applied', label: 'Applied', tone: 'brand' },
  { value: 'under-review', label: 'Under review', tone: 'brand' },
  { value: 'interview', label: 'Interview', tone: 'warning' },
  { value: 'assessment', label: 'Assessment', tone: 'warning' },
  { value: 'offer', label: 'Offer', tone: 'success' },
  { value: 'rejected', label: 'Rejected', tone: 'danger' },
  { value: 'withdrawn', label: 'Withdrawn', tone: 'neutral' },
];

const STATUS_META = Object.fromEntries(STATUS_ORDER.map((s) => [s.value, s])) as Record<ApplicationStatus, (typeof STATUS_ORDER)[number]>;
const ACTIVE_PIPELINE: ApplicationStatus[] = ['saved', 'applied', 'under-review', 'interview', 'assessment', 'offer'];

type SortKey = 'updated' | 'applied' | 'company' | 'status' | 'interview';
const EMPTY_FORM = { company: '', position: '', jobDescription: '', appliedDate: '', resumeVersionId: '', status: 'saved' as ApplicationStatus, notes: '', interviewDate: '' };

export function TrackerPage() {
  const apps = useStored(() => repositories.applications.list());
  const resumes = useStored(() => repositories.resumes.list());
  const versions = useStored(() => repositories.resumeVersions.list());
  const [message, setMessage] = useTransientMessage();
  const [view, setView] = useState<'board' | 'list'>('board');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ApplicationStatus>('all');
  const [sort, setSort] = useState<SortKey>('updated');
  const [editing, setEditing] = useState<Application | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const counts = useMemo(() => Object.fromEntries(STATUS_ORDER.map((s) => [s.value, apps.filter((a) => a.status === s.value).length])), [apps]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = apps.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (!q) return true;
      return [a.company, a.position, a.notes, a.jobDescription].some((f) => f.toLowerCase().includes(q));
    });
    return [...list].sort((a, b) => {
      switch (sort) {
        case 'company': return a.company.localeCompare(b.company);
        case 'status': return STATUS_ORDER.findIndex((s) => s.value === a.status) - STATUS_ORDER.findIndex((s) => s.value === b.status);
        case 'applied': return (b.appliedDate || '').localeCompare(a.appliedDate || '');
        case 'interview': return (a.interviewDate || '9999').localeCompare(b.interviewDate || '9999');
        default: return b.updatedAt.localeCompare(a.updatedAt);
      }
    });
  }, [apps, query, statusFilter, sort]);

  const upcoming = apps
    .filter((a) => a.interviewDate && a.interviewDate >= todayIso())
    .sort((a, b) => a.interviewDate.localeCompare(b.interviewDate))
    .slice(0, 3);

  const openNew = (status: ApplicationStatus = 'saved') => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, status });
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (a: Application) => {
    setEditing(a);
    setForm({
      company: a.company,
      position: a.position,
      jobDescription: a.jobDescription,
      appliedDate: a.appliedDate,
      resumeVersionId: a.resumeVersionId ?? '',
      status: a.status,
      notes: a.notes,
      interviewDate: a.interviewDate,
    });
    setErrors({});
    setFormOpen(true);
  };

  const save = () => {
    const next: Record<string, string> = {};
    if (!form.company.trim()) next.company = 'Company is required.';
    if (!form.position.trim()) next.position = 'Position is required.';
    if (form.appliedDate && !/^\d{4}-\d{2}-\d{2}$/.test(form.appliedDate)) next.appliedDate = 'Use a valid date.';
    if (form.interviewDate && !/^\d{4}-\d{2}-\d{2}$/.test(form.interviewDate)) next.interviewDate = 'Use a valid date.';
    if (form.appliedDate && form.interviewDate && form.interviewDate < form.appliedDate) next.interviewDate = 'Interview date is before the application date.';
    setErrors(next);
    if (Object.keys(next).length) return;

    const record: Application = {
      id: editing?.id ?? newId(),
      company: form.company.trim(),
      position: form.position.trim(),
      jobDescription: form.jobDescription.trim(),
      appliedDate: form.appliedDate,
      resumeVersionId: form.resumeVersionId || null,
      status: form.status,
      notes: form.notes.trim(),
      interviewDate: form.interviewDate,
      createdAt: editing?.createdAt ?? nowIso(),
      updatedAt: nowIso(),
    };
    repositories.applications.upsert(record);
    setFormOpen(false);
    setMessage(editing ? 'Application updated.' : 'Application added.');
  };

  const move = (a: Application, direction: -1 | 1) => {
    const idx = STATUS_ORDER.findIndex((s) => s.value === a.status);
    const target = STATUS_ORDER[idx + direction];
    if (!target) return;
    repositories.applications.upsert({ ...a, status: target.value, updatedAt: nowIso(), appliedDate: a.appliedDate || (target.value !== 'saved' ? todayIso() : '') });
  };

  const remove = (a: Application) => {
    if (!window.confirm(`Delete the application for ${a.position} at ${a.company}?`)) return;
    repositories.applications.remove(a.id);
    setFormOpen(false);
    setMessage('Application deleted.');
  };

  const versionLabel = (id: string | null) => {
    if (!id) return 'Not recorded';
    const v = versions.find((x) => x.id === id);
    if (v) return v.label;
    const r = resumes.find((x) => x.id === id);
    return r ? r.title : 'Not recorded';
  };

  return (
    <>
      <PageHeader
        eyebrow="Module G · Career Development"
        title="Application Tracker"
        description="Track every application from saved to offer. TalentIQ never submits applications for you."
        actions={
          <>
            <div className="inline-flex rounded-lg bg-white p-1 ring-1 ring-slate-200" role="group" aria-label="View">
              <button aria-pressed={view === 'board'} onClick={() => setView('board')} className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${view === 'board' ? 'bg-navy-900 text-white' : 'text-slate-600'}`}><LayoutGrid className="h-3.5 w-3.5" /> Pipeline</button>
              <button aria-pressed={view === 'list'} onClick={() => setView('list')} className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${view === 'list' ? 'bg-navy-900 text-white' : 'text-slate-600'}`}><List className="h-3.5 w-3.5" /> List</button>
            </div>
            <Button onClick={() => openNew()}><Plus className="h-4 w-4" /> Add application</Button>
          </>
        }
      />

      <DemoNotice>Sample applications are labelled demo. Everything you add is stored only in this browser.</DemoNotice>

      {message && <div role="status" className="mt-4 rounded-lg border border-brand-100 bg-brand-50 px-4 py-2.5 text-sm text-brand-600">{message}</div>}

      {/* Pipeline summary */}
      <Card className="mt-6">
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {ACTIVE_PIPELINE.map((s) => (
            <div key={s} className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs text-slate-500">{STATUS_META[s].label}</p>
              <p className="mt-1 text-xl font-semibold text-navy-950">{counts[s]}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-slate-100" aria-label="Pipeline distribution">
          {ACTIVE_PIPELINE.map((s) => (
            <div key={s} className={`h-full ${s === 'offer' ? 'bg-emerald-500' : s === 'interview' || s === 'assessment' ? 'bg-amber-500' : s === 'saved' ? 'bg-slate-300' : 'bg-brand-500'}`} style={{ width: apps.length ? `${(counts[s] / apps.length) * 100}%` : 0 }} />
          ))}
        </div>
        <p className="mt-3 text-xs text-slate-500">
          {counts.rejected} rejected · {counts.withdrawn} withdrawn · {apps.length} total.
          {upcoming[0] && <> Next interview: <span className="font-medium text-slate-700">{upcoming[0].company}</span> on {upcoming[0].interviewDate}.</>}
        </p>
      </Card>

      {/* Filters */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <Input aria-label="Search applications" className="pl-9" placeholder="Search company, position, notes…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <Select aria-label="Filter by status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'all' | ApplicationStatus)} className="sm:w-48">
          <option value="all">All statuses</option>
          {STATUS_ORDER.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </Select>
        <Select aria-label="Sort applications" value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="sm:w-48">
          <option value="updated">Recently updated</option>
          <option value="applied">Application date</option>
          <option value="interview">Interview date</option>
          <option value="company">Company A–Z</option>
          <option value="status">Status</option>
        </Select>
      </div>

      {apps.length === 0 ? (
        <div className="mt-6"><EmptyState title="No applications yet" description="Add your first application to start the pipeline." action={<Button onClick={() => openNew()}>Add application</Button>} /></div>
      ) : view === 'board' ? (
        <div className="mt-6 -mx-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <div className="flex min-w-max gap-4">
            {STATUS_ORDER.map((s) => {
              const col = filtered.filter((a) => a.status === s.value);
              return (
                <section key={s.value} aria-label={`${s.label} column`} className="flex w-64 shrink-0 flex-col rounded-xl bg-slate-100/70 p-3">
                  <header className="mb-3 flex items-center justify-between px-1">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600">{s.label}</h3>
                    <span className="text-xs text-slate-500">{col.length}</span>
                  </header>
                  <div className="space-y-2.5">
                    {col.map((a) => (
                      <article key={a.id} className="rounded-lg bg-white p-3 shadow-sm ring-1 ring-slate-200/70">
                        <button className="block w-full text-left" onClick={() => openEdit(a)}>
                          <p className="text-sm font-semibold text-navy-900">{a.position}</p>
                          <p className="text-xs text-slate-600">{a.company}</p>
                          <p className="mt-2 text-[11px] text-slate-500">
                            {a.appliedDate ? `Applied ${a.appliedDate}` : 'Not applied yet'}
                            {a.interviewDate && ` · Interview ${a.interviewDate}`}
                          </p>
                        </button>
                        <div className="mt-2.5 flex items-center justify-between">
                          <Button variant="ghost" size="sm" aria-label={`Move ${a.company} back`} disabled={s.value === 'saved'} onClick={() => move(a, -1)}><ChevronLeft className="h-3.5 w-3.5" /></Button>
                          <Badge tone={s.tone}>{s.label}</Badge>
                          <Button variant="ghost" size="sm" aria-label={`Move ${a.company} forward`} disabled={s.value === 'withdrawn' || s.value === 'rejected' || s.value === 'offer'} onClick={() => move(a, 1)}><ChevronRight className="h-3.5 w-3.5" /></Button>
                        </div>
                      </article>
                    ))}
                    {col.length === 0 && <p className="px-1 py-6 text-center text-xs text-slate-400">Nothing here</p>}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      ) : (
        <Card className="mt-6 overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Company</th>
                <th className="px-4 py-3 font-medium">Position</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Applied</th>
                <th className="px-4 py-3 font-medium">Interview</th>
                <th className="px-4 py-3 font-medium">CV version</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((a) => (
                <tr key={a.id} className="cursor-pointer hover:bg-slate-50" onClick={() => openEdit(a)}>
                  <td className="px-4 py-3 font-medium text-navy-900">{a.company}</td>
                  <td className="px-4 py-3 text-slate-700">{a.position}</td>
                  <td className="px-4 py-3"><Badge tone={STATUS_META[a.status].tone}>{STATUS_META[a.status].label}</Badge></td>
                  <td className="px-4 py-3 text-slate-600">{a.appliedDate || '—'}</td>
                  <td className="px-4 py-3 text-slate-600">{a.interviewDate || '—'}</td>
                  <td className="px-4 py-3 text-slate-600">{versionLabel(a.resumeVersionId)}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">No applications match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </Card>
      )}

      {/* Add / edit panel */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-navy-950/40" role="dialog" aria-modal="true" aria-label={editing ? 'Edit application' : 'Add application'}>
          <button className="absolute inset-0" aria-label="Close" onClick={() => setFormOpen(false)} />
          <div className="relative flex h-full w-full max-w-lg flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-semibold text-navy-950">{editing ? 'Edit application' : 'New application'}</h2>
              <button className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Close panel" onClick={() => setFormOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="app-company" label="Company" error={errors.company}>
                  <Input id="app-company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
                </Field>
                <Field id="app-position" label="Position" error={errors.position}>
                  <Input id="app-position" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
                </Field>
                <Field id="app-status" label="Status">
                  <Select id="app-status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ApplicationStatus })}>
                    {STATUS_ORDER.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </Select>
                </Field>
                <Field id="app-cv" label="CV version used">
                  <Select id="app-cv" value={form.resumeVersionId} onChange={(e) => setForm({ ...form, resumeVersionId: e.target.value })}>
                    <option value="">Not recorded</option>
                    {resumes.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
                    {versions.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
                  </Select>
                </Field>
                <Field id="app-applied" label="Application date" error={errors.appliedDate}>
                  <Input id="app-applied" type="date" value={form.appliedDate} onChange={(e) => setForm({ ...form, appliedDate: e.target.value })} />
                </Field>
                <Field id="app-interview" label="Interview date" error={errors.interviewDate}>
                  <Input id="app-interview" type="date" value={form.interviewDate} onChange={(e) => setForm({ ...form, interviewDate: e.target.value })} />
                </Field>
              </div>
              <Field id="app-jd" label="Job description (optional)">
                <Textarea id="app-jd" rows={4} value={form.jobDescription} onChange={(e) => setForm({ ...form, jobDescription: e.target.value })} />
              </Field>
              <Field id="app-notes" label="Notes">
                <Textarea id="app-notes" rows={4} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </Field>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">
              {editing ? (
                <Button variant="ghost" onClick={() => remove(editing)}><Trash2 className="h-4 w-4" /> Delete</Button>
              ) : <span />}
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => setFormOpen(false)}>Cancel</Button>
                <Button onClick={save}>Save</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default TrackerPage;
