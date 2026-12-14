import { useState } from 'react';
import { FileUp } from 'lucide-react';
import { Badge, Button, Card, CardTitle, DemoNotice, Field, Select, Textarea, ProgressBar, ScoreRing, scoreTone } from '../ui';
import { useStored } from '../../hooks/useStored';
import { repositories } from '../../services/repositories';
import { cvToPlainText } from '../../services/analysis/aiPrompt';
import { compareCvWithVacancy, type VacancyComparison } from '../../services/analysis/vacancyMatcher';
import { extractDocumentText, SUPPORTED_DOCUMENT_ACCEPT } from '../../services/parsers/documentText';
import { SAMPLE_VACANCIES } from '../../data/sampleVacancies';

const MIN_CHARS = 40;

export function CvVacancyCompare() {
  const resumes = useStored(() => repositories.resumes.list());

  const [cvChoice, setCvChoice] = useState<string>('');
  const [uploadedCv, setUploadedCv] = useState<{ name: string; text: string } | null>(null);
  const [vacancyText, setVacancyText] = useState('');
  const [vacancyName, setVacancyName] = useState('');
  const [sampleId, setSampleId] = useState('');
  const [result, setResult] = useState<VacancyComparison | null>(null);
  const [status, setStatus] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Default: the first CV from CV Studio if one exists, otherwise an uploaded file.
  const cvSource = cvChoice || resumes[0]?.id || 'upload';
  const cvText = cvSource === 'upload' ? uploadedCv?.text ?? '' : cvTextFor(resumes, cvSource);
  const canCompare = cvText.trim().length >= MIN_CHARS && vacancyText.trim().length >= MIN_CHARS;

  const readCvFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setStatus(null);
    try {
      const { text } = await extractDocumentText(file);
      setUploadedCv({ name: file.name, text });
      setCvChoice('upload');
      setResult(null);
      setStatus({ kind: 'ok', text: `Read ${countWords(text)} words from ${file.name}.` });
    } catch (error) {
      setUploadedCv(null);
      setStatus({ kind: 'error', text: error instanceof Error ? error.message : 'Could not read this file.' });
    } finally {
      setBusy(false);
    }
  };

  const readVacancyFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setStatus(null);
    try {
      const { text } = await extractDocumentText(file);
      setVacancyText(text);
      setVacancyName(file.name.replace(/\.[a-z]+$/i, ''));
      setSampleId('');
      setResult(null);
      setStatus({ kind: 'ok', text: `Vacancy loaded from ${file.name}. Review the text, then compare.` });
    } catch (error) {
      setStatus({ kind: 'error', text: error instanceof Error ? error.message : 'Could not read this file.' });
    } finally {
      setBusy(false);
    }
  };

  const chooseSample = (id: string) => {
    setSampleId(id);
    const sample = SAMPLE_VACANCIES.find((s) => s.id === id);
    if (sample) {
      setVacancyText(sample.text);
      setVacancyName(sample.title);
      setResult(null);
    }
  };

  const compare = () => {
    if (!canCompare) return;
    setResult(compareCvWithVacancy(cvText, vacancyText));
  };

  return (
    <Card className="space-y-6">
      <div>
        <CardTitle>Compare any CV with any vacancy</CardTitle>
        <p className="text-sm text-slate-600">
          Works for any profession. Upload your CV (PDF, Word or text), choose or paste a vacancy, and see which key terms your CV already covers.
        </p>
      </div>

      <DemoNotice>
        <strong>Rule-based comparison, not AI.</strong> Files are read in your browser and are not uploaded anywhere. Sample vacancies are fictional.
      </DemoNotice>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* CV side */}
        <div className="space-y-4">
          <p className="text-sm font-semibold text-navy-900">1. Your CV</p>
          <Field id="cv-source" label="CV to compare">
            <Select id="cv-source" value={cvSource} onChange={(e) => { setCvChoice(e.target.value); setResult(null); }}>
              <option value="upload">Uploaded file {uploadedCv ? `(${uploadedCv.name})` : ''}</option>
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>CV Studio: {r.title}</option>
              ))}
            </Select>
          </Field>
          <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-medium text-navy-800 ring-1 ring-inset ring-slate-300 hover:bg-slate-50">
            <FileUp className="h-4 w-4" aria-hidden /> Upload CV (PDF, .docx, .txt)
            <input
              type="file"
              accept={SUPPORTED_DOCUMENT_ACCEPT}
              className="sr-only"
              disabled={busy}
              onChange={(e) => { readCvFile(e.target.files?.[0]); e.target.value = ''; }}
            />
          </label>
          <p className="text-xs text-slate-500">
            {cvSource === 'upload'
              ? uploadedCv ? `${countWords(uploadedCv.text)} words read from ${uploadedCv.name}.` : 'No file uploaded yet.'
              : 'Using the CV you built in CV Studio.'}
          </p>
        </div>

        {/* Vacancy side */}
        <div className="space-y-4">
          <p className="text-sm font-semibold text-navy-900">2. The vacancy</p>
          <Field id="sample-vacancy" label="Start from a sample vacancy (fictional)">
            <Select id="sample-vacancy" value={sampleId} onChange={(e) => chooseSample(e.target.value)}>
              <option value="">Write or paste my own</option>
              {SAMPLE_VACANCIES.map((s) => (
                <option key={s.id} value={s.id}>{s.title} · {s.field}</option>
              ))}
            </Select>
          </Field>
          <Field id="vacancy-text" label="Vacancy text" hint={vacancyName ? `Source: ${vacancyName}` : 'Paste the requirements and responsibilities.'}>
            <Textarea
              id="vacancy-text"
              rows={7}
              value={vacancyText}
              onChange={(e) => { setVacancyText(e.target.value); setSampleId(''); setResult(null); }}
              placeholder="Paste any vacancy text here, in any profession…"
            />
          </Field>
          <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-medium text-navy-800 ring-1 ring-inset ring-slate-300 hover:bg-slate-50">
            <FileUp className="h-4 w-4" aria-hidden /> Upload vacancy (PDF, .docx, .txt)
            <input
              type="file"
              accept={SUPPORTED_DOCUMENT_ACCEPT}
              className="sr-only"
              disabled={busy}
              onChange={(e) => { readVacancyFile(e.target.files?.[0]); e.target.value = ''; }}
            />
          </label>
        </div>
      </div>

      {status && (
        <p role={status.kind === 'error' ? 'alert' : 'status'} className={`text-sm ${status.kind === 'error' ? 'text-rose-600' : 'text-slate-600'}`}>
          {status.text}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={compare} disabled={!canCompare || busy}>Compare CV with vacancy</Button>
        {!canCompare && (
          <p className="text-xs text-slate-500">Add a CV and at least {MIN_CHARS} characters of vacancy text to compare.</p>
        )}
      </div>

      {result && <ComparisonResult result={result} />}
    </Card>
  );
}

function ComparisonResult({ result }: { result: VacancyComparison }) {
  return (
    <div className="space-y-6 border-t border-slate-200 pt-6">
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
        <ScoreRing score={result.overall} size={130} label={`Overall match ${result.overall} out of 100`} />
        <div className="w-full flex-1 space-y-4">
          <Bar label="Key terms found" value={result.keywordScore} note={`${result.matchedKeywords.length} of ${result.matchedKeywords.length + result.missingKeywords.length} key terms appear in your CV`} />
          {result.skillsScore !== null && (
            <Bar label="Known skills" value={result.skillsScore} note={`${result.matchedSkills.length} of ${result.matchedSkills.length + result.missingSkills.length} recognised skills found`} />
          )}
          {result.experienceScore !== null && (
            <Bar
              label="Experience"
              value={result.experienceScore}
              note={result.cvYears === null ? `Vacancy asks for ${result.requiredYears}+ years; none found in your CV text` : `Vacancy asks for ${result.requiredYears}+ years; your CV shows about ${result.cvYears}`}
            />
          )}
          <p className="text-xs text-slate-500">Overall combines the parts that can be measured in both texts.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <p className="mb-2 text-sm font-semibold text-navy-900">Found in your CV</p>
          {result.matchedKeywords.length ? (
            <div className="flex flex-wrap gap-1.5">{result.matchedKeywords.map((k) => <Badge key={k} tone="success">{k}</Badge>)}</div>
          ) : (
            <p className="text-sm text-slate-500">None of the key terms were found.</p>
          )}
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold text-navy-900">Not found in your CV</p>
          <p className="mb-2 text-xs text-slate-500">Add these only if you have real experience with them.</p>
          {result.missingKeywords.length ? (
            <div className="flex flex-wrap gap-1.5">{result.missingKeywords.slice(0, 20).map((k) => <Badge key={k} tone="warning">{k}</Badge>)}</div>
          ) : (
            <p className="text-sm text-slate-500">Every key term appears in your CV.</p>
          )}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-navy-900">Suggestions</p>
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
          {result.suggestions.map((s) => <li key={s}>{s}</li>)}
        </ul>
      </div>
    </div>
  );
}

function Bar({ label, value, note }: { label: string; value: number; note: string }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="font-medium text-navy-900">{label}</span>
        <span className="font-semibold text-navy-950">{value}</span>
      </div>
      <ProgressBar value={value} tone={scoreTone(value)} label={label} />
      <p className="mt-1 text-xs text-slate-500">{note}</p>
    </div>
  );
}

function cvTextFor(resumes: ReturnType<typeof repositories.resumes.list>, id: string): string {
  const resume = resumes.find((r) => r.id === id);
  return resume ? cvToPlainText(resume) : '';
}

function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}
