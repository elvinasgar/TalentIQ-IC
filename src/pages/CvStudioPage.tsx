import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Copy, Download, FilePlus2, History, Printer, RotateCcw, Save, Trash2 } from 'lucide-react';
import { PageHeader, Button, Card, CardTitle, Badge, EmptyState, DemoNotice, Input } from '../components/ui';
import { CvEditor } from '../components/cv/CvEditor';
import { CvPreview } from '../components/cv/CvPreview';
import { useStored, useTransientMessage } from '../hooks/useStored';
import { repositories } from '../services/repositories';
import { createBlankResume, duplicateResume, validateResume, TEMPLATE_INFO } from '../services/cv/resumeFactory';
import { exportResumePdf } from '../services/export/pdfExport';
import { nowIso, newId } from '../services/utils/ids';
import type { Resume, ResumeVersion } from '../types/models';

export function CvStudioPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const resumes = useStored(() => repositories.resumes.list());
  const versions = useStored(() => repositories.resumeVersions.list());
  const [message, setMessage] = useTransientMessage();
  const [mobileView, setMobileView] = useState<'edit' | 'preview'>('edit');

  const selectedId = params.get('id') ?? resumes[0]?.id ?? null;
  const saved = useMemo(() => resumes.find((r) => r.id === selectedId) ?? null, [resumes, selectedId]);

  const [draft, setDraft] = useState<Resume | null>(saved);
  const [dirty, setDirty] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [exporting, setExporting] = useState(false);

  // Load the selected resume into the draft whenever the selection changes.
  useEffect(() => {
    setDraft(saved ? structuredClone(saved) : null);
    setDirty(false);
    setErrors({});
  }, [saved?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const select = (id: string) => setParams({ id });

  const handleChange = (next: Resume) => {
    setDraft(next);
    setDirty(true);
    setErrors(validateResume(next));
  };

  const save = () => {
    if (!draft) return;
    const found = validateResume(draft);
    setErrors(found);
    if (Object.keys(found).length) {
      setMessage('Please fix the highlighted fields before saving.');
      return;
    }
    repositories.resumes.upsert({ ...draft, updatedAt: nowIso() });
    setDirty(false);
    setMessage('CV saved in this browser.');
  };

  const create = () => {
    const blank = createBlankResume(`CV ${resumes.length + 1}`, repositories.preferences.get().defaultTemplate);
    repositories.resumes.upsert(blank);
    setParams({ id: blank.id });
    setMessage('New CV created.');
  };

  const duplicate = () => {
    if (!saved) return;
    const copy = duplicateResume(saved, `${saved.title} (copy)`);
    repositories.resumes.upsert(copy);
    setParams({ id: copy.id });
    setMessage('Copy created.');
  };

  const remove = () => {
    if (!saved) return;
    if (!window.confirm(`Delete "${saved.title}" and its saved versions? This cannot be undone.`)) return;
    repositories.resumes.remove(saved.id);
    repositories.resumeVersions.replaceAll(repositories.resumeVersions.list().filter((v) => v.resumeId !== saved.id));
    setParams({});
    setMessage('CV deleted.');
  };

  const saveVersion = () => {
    if (!draft) return;
    const label = `Version ${versions.filter((v) => v.resumeId === draft.id).length + 1} · ${new Date().toLocaleDateString()}`;
    const version: ResumeVersion = { id: newId(), resumeId: draft.id, label, snapshot: structuredClone(draft), createdAt: nowIso() };
    repositories.resumeVersions.upsert(version);
    setMessage(`Saved as "${label}".`);
  };

  const restore = (v: ResumeVersion) => {
    if (!draft) return;
    const restored: Resume = { ...structuredClone(v.snapshot), id: draft.id, updatedAt: nowIso() };
    setDraft(restored);
    setDirty(true);
    setMessage('Version loaded into the editor. Save to keep it.');
  };

  const exportPdf = async () => {
    if (!draft) return;
    const found = validateResume(draft);
    if (Object.keys(found).length) {
      setErrors(found);
      setMessage('Fix the highlighted fields before exporting.');
      return;
    }
    setExporting(true);
    try {
      await exportResumePdf(draft);
      setMessage('PDF downloaded.');
    } catch (error) {
      console.error(error);
      setMessage('PDF export failed. Try again or use Print.');
    } finally {
      setExporting(false);
    }
  };

  const currentVersions = versions.filter((v) => v.resumeId === selectedId);

  return (
    <>
      <PageHeader
        eyebrow="Module A · AI CV Studio"
        title="CV Studio"
        description="Create, edit and export CVs. Save versions so you can tailor each application."
        actions={
          <Button variant="secondary" onClick={create}>
            <FilePlus2 className="h-4 w-4" /> New CV
          </Button>
        }
      />

      <DemoNotice>
        Sample CVs are marked <strong>Sample</strong>. Editing, saving, versions and PDF export work for real. No AI rewriting is applied here:
        writing tips are rule-based and never add experience you did not enter.
      </DemoNotice>

      {message && (
        <div role="status" className="mt-4 rounded-lg border border-brand-100 bg-brand-50 px-4 py-2.5 text-sm text-brand-600">
          {message}
        </div>
      )}

      {resumes.length === 0 || !draft ? (
        <div className="mt-6">
          <EmptyState
            title="No CVs yet"
            description="Create your first CV to start editing and exporting."
            action={
              <Button onClick={create}>
                <FilePlus2 className="h-4 w-4" /> Create a CV
              </Button>
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-6 xl:grid-cols-[260px_minmax(0,1fr)_minmax(0,1fr)]">
          {/* Resume list */}
          <aside className="space-y-3">
            <Card className="p-3">
              <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Your CVs</p>
              <ul className="space-y-1">
                {resumes.map((r) => (
                  <li key={r.id}>
                    <button
                      onClick={() => select(r.id)}
                      aria-current={r.id === selectedId ? 'true' : undefined}
                      className={`w-full rounded-lg px-3 py-2.5 text-left transition ${
                        r.id === selectedId ? 'bg-brand-50 ring-1 ring-brand-100' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-medium text-navy-900">{r.title}</span>
                        {r.id.startsWith('demo-') && <Badge tone="demo">Sample</Badge>}
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-500">
                        {TEMPLATE_INFO[r.template].label} · updated {new Date(r.updatedAt).toLocaleDateString()}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="p-4">
              <CardTitle>Versions</CardTitle>
              {currentVersions.length === 0 ? (
                <p className="text-xs text-slate-500">No saved versions yet. Use “Save version” before tailoring this CV to a new job.</p>
              ) : (
                <ul className="space-y-2">
                  {currentVersions.map((v) => (
                    <li key={v.id} className="flex items-center justify-between gap-2 rounded-md border border-slate-200 p-2.5">
                      <span className="flex min-w-0 items-center gap-2 text-xs text-slate-700">
                        <History className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden />
                        <span className="truncate">{v.label}</span>
                      </span>
                      <span className="flex shrink-0 gap-1">
                        <Button size="sm" variant="ghost" aria-label={`Restore ${v.label}`} onClick={() => restore(v)}>
                          <RotateCcw className="h-3.5 w-3.5" />
                        </Button>
                        <Button size="sm" variant="ghost" aria-label={`Delete ${v.label}`} onClick={() => repositories.resumeVersions.remove(v.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <Button variant="secondary" size="sm" className="mt-3 w-full" onClick={saveVersion}>
                Save current as version
              </Button>
            </Card>
          </aside>

          {/* Mobile tab switch */}
          <div className="flex gap-2 xl:hidden">
            {(['edit', 'preview'] as const).map((v) => (
              <button
                key={v}
                onClick={() => setMobileView(v)}
                className={`flex-1 rounded-lg py-2 text-sm font-medium ${mobileView === v ? 'bg-navy-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}
              >
                {v === 'edit' ? 'Edit' : 'Preview'}
              </button>
            ))}
          </div>

          {/* Editor */}
          <section className={`min-w-0 space-y-4 ${mobileView === 'preview' ? 'hidden xl:block' : ''}`} aria-label="CV editor">
            <div className="flex flex-wrap items-center gap-2">
              <Input
                aria-label="CV name"
                value={draft.title}
                onChange={(e) => handleChange({ ...draft, title: e.target.value })}
                className="h-9 max-w-xs font-medium"
              />
              {dirty ? <Badge tone="warning">Unsaved changes</Badge> : <Badge tone="success">Saved</Badge>}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button onClick={save} disabled={!dirty}>
                <Save className="h-4 w-4" /> Save
              </Button>
              <Button variant="secondary" onClick={exportPdf} loading={exporting}>
                <Download className="h-4 w-4" /> Export PDF
              </Button>
              <Button variant="secondary" onClick={() => window.print()}>
                <Printer className="h-4 w-4" /> Print
              </Button>
              <Button variant="ghost" onClick={duplicate} disabled={!saved}>
                <Copy className="h-4 w-4" /> Duplicate
              </Button>
              <Button variant="ghost" onClick={remove} disabled={!saved}>
                <Trash2 className="h-4 w-4" /> Delete
              </Button>
            </div>

            <CvEditor draft={draft} errors={errors} onChange={handleChange} />
            <div className="pt-2 text-right">
              <button className="text-xs text-slate-500 underline underline-offset-2" onClick={() => navigate('/app/cv/analysis?id=' + (saved?.id ?? ''))}>
                Analyse this CV →
              </button>
            </div>
          </section>

          {/* Preview */}
          <section className={`min-w-0 ${mobileView === 'edit' ? 'hidden xl:block' : ''}`} aria-label="CV preview">
            <div className="sticky top-24">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Live preview · {TEMPLATE_INFO[draft.template].label}</p>
              <div className="max-h-[calc(100vh-9rem)] overflow-auto rounded-xl bg-slate-100 p-3 sm:p-5">
                <CvPreview resume={draft} />
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
