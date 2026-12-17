import { cloneData } from '../services/utils/clone';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Copy, Download, FileText, FilePlus2, History, Mail, Paperclip, Printer, RotateCcw, Save, Trash2, X } from 'lucide-react';
import { PageHeader, Button, Card, CardTitle, Badge, EmptyState, DemoNotice, Input } from '../components/ui';
import { CvEditor } from '../components/cv/CvEditor';
import { CvPreview } from '../components/cv/CvPreview';
import { useStored, useTransientMessage } from '../hooks/useStored';
import { repositories } from '../services/repositories';
import { createBlankResume, duplicateResume, validateResume, TEMPLATE_INFO } from '../services/cv/resumeFactory';
import { exportResumePdf } from '../services/export/pdfExport';
import { downloadResumeDocx } from '../services/export/docxExport';
import { buildGmailComposeUrl, defaultCvEmail } from '../services/export/gmail';
import { readAsDataUrl, formatBytes } from '../services/utils/files';
import { nowIso, newId } from '../services/utils/ids';
import { CV_EXAMPLES } from '../data/cvExamples';
import type { Resume, ResumeVersion } from '../types/models';

const MAX_ATTACHMENT_BYTES = 1.5 * 1024 * 1024;
const ATTACHMENT_TYPES = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword'];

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
  const [gmailOpen, setGmailOpen] = useState(false);
  const [gmail, setGmail] = useState({ to: '', subject: '', body: '' });
  const [fileError, setFileError] = useState('');

  useEffect(() => {
    setDraft(saved ? cloneData(saved) : null);
    setDirty(false);
    setErrors({});
    setFileError('');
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
    try {
      repositories.resumes.upsert({ ...draft, updatedAt: nowIso() });
      setDirty(false);
      setMessage('CV saved in this browser.');
    } catch {
      setMessage('Could not save. This browser’s storage may be full. Remove the attached file or some photos and try again.');
    }
  };

  const create = () => {
    const blank = createBlankResume(`CV ${resumes.length + 1}`, repositories.preferences.get().defaultTemplate);
    repositories.resumes.upsert(blank);
    setParams({ id: blank.id });
    setMessage('New CV created.');
  };

  const createFromExample = (key: string) => {
    const example = CV_EXAMPLES.find((x) => x.key === key);
    if (!example) return;
    const copy = example.build();
    repositories.resumes.upsert(copy);
    setParams({ id: copy.id });
    setMessage(`“${example.label}” copied into your CVs. Replace the sample details with your own.`);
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
    // Versions do not store the uploaded file, to keep LocalStorage use low.
    const version: ResumeVersion = { id: newId(), resumeId: draft.id, label, snapshot: { ...cloneData(draft), attachment: null }, createdAt: nowIso() };
    repositories.resumeVersions.upsert(version);
    setMessage(`Saved as “${label}”.`);
  };

  const restore = (v: ResumeVersion) => {
    if (!draft) return;
    const restored: Resume = { ...cloneData(v.snapshot), id: draft.id, attachment: draft.attachment, updatedAt: nowIso() };
    setDraft(restored);
    setDirty(true);
    setMessage('Version loaded into the editor. Save to keep it.');
  };

  const checkedDraft = (): Resume | null => {
    if (!draft) return null;
    const found = validateResume(draft);
    if (Object.keys(found).length) {
      setErrors(found);
      setMessage('Fix the highlighted fields first.');
      return null;
    }
    return draft;
  };

  const exportPdf = async () => {
    const d = checkedDraft();
    if (!d) return;
    setExporting(true);
    try {
      await exportResumePdf(d);
      setMessage('PDF downloaded.');
    } catch (error) {
      console.error(error);
      setMessage('PDF export failed. Try again or use Print.');
    } finally {
      setExporting(false);
    }
  };

  const exportDocx = async () => {
    const d = checkedDraft();
    if (!d) return;
    setExporting(true);
    try {
      await downloadResumeDocx(d);
      setMessage('Word file downloaded. Photos are not included in the .docx file.');
    } catch (error) {
      console.error(error);
      setMessage('Word export failed. Try the PDF export instead.');
    } finally {
      setExporting(false);
    }
  };

  const openGmail = () => {
    if (!draft) return;
    const d = checkedDraft();
    if (!d) return;
    const name = d.personal.fullName || 'Candidate';
    const template = defaultCvEmail(name, d.targetRole);
    setGmail({ to: '', subject: template.subject, body: template.body });
    setGmailOpen(true);
  };

  const gmailUrl = buildGmailComposeUrl({ to: gmail.to, subject: gmail.subject, body: gmail.body });

  const onAttach = async (file: File | undefined) => {
    if (!file || !draft) return;
    const isAllowed = ATTACHMENT_TYPES.includes(file.type) || /\.(pdf|docx|doc)$/i.test(file.name);
    if (!isAllowed) {
      setFileError('Upload a PDF or Word file (.pdf, .docx, .doc).');
      return;
    }
    if (file.size > MAX_ATTACHMENT_BYTES) {
      setFileError('This file is larger than 1.5 MB. Export a smaller PDF and try again.');
      return;
    }
    try {
      const dataUrl = await readAsDataUrl(file);
      handleChange({ ...draft, attachment: { name: file.name, type: file.type || 'application/octet-stream', size: file.size, dataUrl, uploadedAt: nowIso() } });
      setFileError('');
      setMessage('File added to this CV. Save to keep it.');
    } catch {
      setFileError('Could not read this file.');
    }
  };

  const downloadAttachment = () => {
    if (!draft?.attachment) return;
    const a = document.createElement('a');
    a.href = draft.attachment.dataUrl;
    a.download = draft.attachment.name;
    a.click();
  };

  const currentVersions = versions.filter((v) => v.resumeId === selectedId);

  return (
    <>
      <PageHeader
        eyebrow="Module A · AI CV Studio"
        title="CV Studio"
        description="Create, edit and export CVs. Pick a template, add a photo, upload your own file, and send it on by email."
        actions={
          <Button variant="secondary" onClick={create}>
            <FilePlus2 className="h-4 w-4" /> New CV
          </Button>
        }
      />

      <DemoNotice>
        Sample CVs and examples are fictional and marked as such. Editing, saving, versions, photos, file upload and exports work in your browser.
        Writing tips are rule-based and never add experience you did not enter.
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
            description="Create a CV from scratch, or start from one of the professional examples below."
            action={
              <Button onClick={create}>
                <FilePlus2 className="h-4 w-4" /> Create a CV
              </Button>
            }
          />
          <ExamplesCard onUse={createFromExample} />
        </div>
      ) : (
        <div className="mt-6 grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)_minmax(0,1fr)]">
          {/* Left column: list, original file, versions, examples */}
          <aside className="min-w-0 space-y-3">
            <Card className="p-3">
              <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Your CVs</p>
              <ul className="space-y-1">
                {resumes.map((r) => (
                  <li key={r.id}>
                    <button
                      onClick={() => select(r.id)}
                      aria-current={r.id === selectedId ? 'true' : undefined}
                      className={`w-full rounded-lg px-3 py-2.5 text-left transition ${r.id === selectedId ? 'bg-brand-50 ring-1 ring-brand-100' : 'hover:bg-slate-50'}`}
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
              <CardTitle>Your original file</CardTitle>
              <p className="mb-3 text-xs text-slate-500">Upload your existing CV (PDF or Word) to keep it with this CV, then download it or add the new details in the editor.</p>
              {draft.attachment ? (
                <div className="space-y-2 rounded-lg border border-slate-200 p-3">
                  <p className="flex items-center gap-2 text-sm font-medium text-navy-900"><FileText className="h-4 w-4 text-brand-600" aria-hidden /><span className="truncate">{draft.attachment.name}</span></p>
                  <p className="text-xs text-slate-500">{formatBytes(draft.attachment.size)} · added {new Date(draft.attachment.uploadedAt).toLocaleDateString()}</p>
                  <div className="flex gap-2">
                    <Button size="sm" variant="secondary" onClick={downloadAttachment}><Download className="h-3.5 w-3.5" /> Download</Button>
                    <Button size="sm" variant="ghost" onClick={() => handleChange({ ...draft, attachment: null })}><Trash2 className="h-3.5 w-3.5" /> Remove</Button>
                  </div>
                </div>
              ) : (
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-4 text-sm font-medium text-navy-800 hover:bg-slate-50">
                  <Paperclip className="h-4 w-4" aria-hidden /> Upload PDF or Word
                  <input type="file" accept=".pdf,.docx,.doc,application/pdf" className="sr-only" onChange={(e) => { onAttach(e.target.files?.[0]); e.target.value = ''; }} />
                </label>
              )}
              {fileError && <p role="alert" className="mt-2 text-xs text-rose-600">{fileError}</p>}
              <p className="mt-2 text-[11px] text-slate-500">Up to 1.5 MB. Stored only on this device.</p>
            </Card>

            <Card className="p-4">
              <CardTitle>Versions</CardTitle>
              {currentVersions.length === 0 ? (
                <p className="text-xs text-slate-500">No saved versions yet. Use “Save current as version” before tailoring this CV to a new job.</p>
              ) : (
                <ul className="space-y-2">
                  {currentVersions.map((v) => (
                    <li key={v.id} className="flex items-center justify-between gap-2 rounded-md border border-slate-200 p-2.5">
                      <span className="flex min-w-0 items-center gap-2 text-xs text-slate-700">
                        <History className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden />
                        <span className="truncate">{v.label}</span>
                      </span>
                      <span className="flex shrink-0 gap-1">
                        <Button size="sm" variant="ghost" aria-label={`Restore ${v.label}`} onClick={() => restore(v)}><RotateCcw className="h-3.5 w-3.5" /></Button>
                        <Button size="sm" variant="ghost" aria-label={`Delete ${v.label}`} onClick={() => repositories.resumeVersions.remove(v.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <Button variant="secondary" size="sm" className="mt-3 w-full" onClick={saveVersion}>Save current as version</Button>
            </Card>

            <ExamplesCard onUse={createFromExample} compact />
          </aside>

          {/* Mobile tab switch */}
          <div className="flex gap-2 xl:hidden">
            {(['edit', 'preview'] as const).map((v) => (
              <button key={v} onClick={() => setMobileView(v)} className={`flex-1 rounded-lg py-2 text-sm font-medium ${mobileView === v ? 'bg-navy-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>
                {v === 'edit' ? 'Edit' : 'Preview'}
              </button>
            ))}
          </div>

          {/* Editor */}
          <section className={`min-w-0 space-y-4 ${mobileView === 'preview' ? 'hidden xl:block' : ''}`} aria-label="CV editor">
            <div className="flex flex-wrap items-center gap-2">
              <Input aria-label="CV name" value={draft.title} onChange={(e) => handleChange({ ...draft, title: e.target.value })} className="h-9 max-w-xs font-medium" />
              {dirty ? <Badge tone="warning">Unsaved changes</Badge> : <Badge tone="success">Saved</Badge>}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button onClick={save} disabled={!dirty}><Save className="h-4 w-4" /> Save</Button>
              <Button variant="secondary" onClick={exportPdf} loading={exporting}><Download className="h-4 w-4" /> PDF</Button>
              <Button variant="secondary" onClick={exportDocx} loading={exporting}><FileText className="h-4 w-4" /> Word (.docx)</Button>
              <Button variant="secondary" onClick={openGmail}><Mail className="h-4 w-4" /> Send via Gmail</Button>
              <Button variant="ghost" onClick={() => window.print()}><Printer className="h-4 w-4" /> Print</Button>
              <Button variant="ghost" onClick={duplicate} disabled={!saved}><Copy className="h-4 w-4" /> Duplicate</Button>
              <Button variant="ghost" onClick={remove} disabled={!saved}><Trash2 className="h-4 w-4" /> Delete</Button>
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

      {gmailOpen && draft && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy-950/40 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Send CV via Gmail">
          <button className="absolute inset-0" aria-label="Close" onClick={() => setGmailOpen(false)} />
          <div className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:max-w-xl sm:rounded-2xl sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-navy-950">Send your CV via Gmail</h2>
              <button className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Close" onClick={() => setGmailOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <ol className="mb-5 space-y-2 text-sm text-slate-700">
              <li className="flex gap-2"><span className="font-semibold text-brand-600">1.</span> Download your CV as PDF (or Word) below.</li>
              <li className="flex gap-2"><span className="font-semibold text-brand-600">2.</span> Open Gmail with the message prefilled. Gmail cannot attach files from a link, so this step is manual.</li>
              <li className="flex gap-2"><span className="font-semibold text-brand-600">3.</span> In Gmail, click the paperclip icon and choose the file you downloaded.</li>
            </ol>
            <div className="space-y-3">
              <label className="block text-xs font-medium text-slate-700">To (optional)
                <Input className="mt-1.5" value={gmail.to} placeholder="hr@company.com" onChange={(e) => setGmail({ ...gmail, to: e.target.value })} />
              </label>
              <label className="block text-xs font-medium text-slate-700">Subject
                <Input className="mt-1.5" value={gmail.subject} onChange={(e) => setGmail({ ...gmail, subject: e.target.value })} />
              </label>
              <label className="block text-xs font-medium text-slate-700">Message
                <textarea className="mt-1.5 w-full rounded-lg border border-slate-300 p-3 text-sm leading-relaxed focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20" rows={7} value={gmail.body} onChange={(e) => setGmail({ ...gmail, body: e.target.value })} />
              </label>
            </div>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-between">
              <Button variant="secondary" onClick={exportPdf} loading={exporting}><Download className="h-4 w-4" /> 1. Download PDF</Button>
              <a href={gmailUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-500">
                <Mail className="h-4 w-4" /> 2. Open Gmail
              </a>
            </div>
            <p className="mt-4 text-xs text-slate-500">Nothing is sent by TalentIQ. You review and send the email yourself in Gmail. For a full walkthrough of Gmail, see the Email & Gmail guide.</p>
          </div>
        </div>
      )}
    </>
  );
}

function ExamplesCard({ onUse, compact = false }: { onUse: (key: string) => void; compact?: boolean }) {
  return (
    <Card className={compact ? 'p-4' : 'mt-6'}>
      <CardTitle>Professional examples</CardTitle>
      <p className="mb-3 text-xs text-slate-500">Fictional CVs for inspiration. Copy one, then replace every detail with your own.</p>
      <ul className="space-y-2">
        {CV_EXAMPLES.map((ex) => (
          <li key={ex.key} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 p-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-navy-900">{ex.label}</p>
              <p className="text-xs text-slate-500">{ex.level} · {TEMPLATE_INFO[ex.template].label}</p>
            </div>
            <Button size="sm" variant="secondary" onClick={() => onUse(ex.key)}>Use</Button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default CvStudioPage;
