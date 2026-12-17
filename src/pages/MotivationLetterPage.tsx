import { useState } from 'react';
import { Button, ButtonLink, Card, CardTitle, DemoNotice, EmptyState, Field, Input, PageHeader, Textarea } from '../components/ui';
import { useCopy } from '../i18n/useLanguage';
import { useResumeChoice } from '../hooks/useResumeChoice';
import { useStored } from '../hooks/useStored';
import { repositories } from '../services/repositories';
import { buildCoverLetterDraft } from '../services/career/coverLetter';
import { newId, nowIso } from '../services/utils/ids';

const EN = {
  eyebrow: 'CV',
  title: 'Motivation letter',
  description: 'Draft a cover letter from your CV and profile, for any vacancy.',
  demo: 'Demo template built only from facts in your profile and CV. It is written in English for now. Review and edit every sentence before you send it.',
  noCvTitle: 'Create a CV first',
  noCvText: 'The letter uses facts from a CV in CV Studio.',
  cv: 'CV to use',
  jobTitle: 'Vacancy title',
  company: 'Company',
  jobText: 'Vacancy text',
  jobHint: 'Paste at least a few lines of the requirements.',
  generate: 'Generate draft',
  copy: 'Copy',
  copied: 'Copied.',
  draft: 'Your draft',
  editHint: 'Edit freely. Only facts from your profile and CV are used.',
  tooShort: 'Paste at least 80 characters of vacancy text.',
  noTitle: 'Enter the vacancy title.',
};

const AZ: typeof EN = {
  eyebrow: 'CV',
  title: 'Motivasiya məktubu',
  description: 'İstənilən vakansiya üçün CV-nizə və profilinizə əsaslanan motivasiya məktubu hazırlayın.',
  demo: 'Yalnız profilinizdəki və CV-nizdəki faktlara əsaslanan demo şablondur. Hələlik ingilis dilindədir. Göndərməzdən əvvəl hər cümləni oxuyun və redaktə edin.',
  noCvTitle: 'Əvvəl CV yaradın',
  noCvText: 'Məktub CV Studio-dakı CV-dən faktlar götürür.',
  cv: 'İstifadə ediləcək CV',
  jobTitle: 'Vakansiyanın adı',
  company: 'Şirkət',
  jobText: 'Vakansiya mətni',
  jobHint: 'Tələblərdən ən azı bir neçə sətir yapışdırın.',
  generate: 'Mətn hazırla',
  copy: 'Kopyala',
  copied: 'Kopyalandı.',
  draft: 'Hazır mətn',
  editHint: 'Sərbəst redaktə edin. Yalnız profilinizdən və CV-nizdən faktlar istifadə olunur.',
  tooShort: 'Vakansiya mətnindən ən azı 80 simvol yapışdırın.',
  noTitle: 'Vakansiyanın adını daxil edin.',
};

export function MotivationLetterPage() {
  const t = useCopy({ en: EN, az: AZ });
  const { resumes, resume, selectedId, setChosenId } = useResumeChoice();
  const profile = useStored(() => repositories.profile.get());
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [text, setText] = useState('');
  const [letter, setLetter] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  if (!resume) {
    return (
      <>
        <PageHeader eyebrow={t.eyebrow} title={t.title} description={t.description} />
        <EmptyState title={t.noCvTitle} description={t.noCvText} action={<ButtonLink to="/app/cv">CV Studio</ButtonLink>} />
      </>
    );
  }

  const generate = () => {
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = t.noTitle;
    if (text.trim().length < 80) next.text = t.tooShort;
    setErrors(next);
    if (Object.keys(next).length) return;
    const job = { id: newId(), title: title.trim(), company: company.trim(), text: text.trim(), sourceUrl: '', createdAt: nowIso() };
    setLetter(buildCoverLetterDraft({ profile, resume, job }));
  };

  const copyLetter = () => {
    navigator.clipboard?.writeText(letter).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.title} description={t.description} />
      <DemoNotice>{t.demo}</DemoNotice>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Card className="space-y-4">
          <Field id="letter-cv" label={t.cv}>
            <select id="letter-cv" value={selectedId} onChange={(e) => setChosenId(e.target.value)} className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm">
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>{r.title}</option>
              ))}
            </select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="letter-title" label={t.jobTitle} error={errors.title}>
              <Input id="letter-title" value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <Field id="letter-company" label={t.company}>
              <Input id="letter-company" value={company} onChange={(e) => setCompany(e.target.value)} />
            </Field>
          </div>
          <Field id="letter-text" label={t.jobText} hint={t.jobHint} error={errors.text}>
            <Textarea id="letter-text" rows={8} value={text} onChange={(e) => setText(e.target.value)} />
          </Field>
          <Button onClick={generate}>{t.generate}</Button>
        </Card>

        <Card>
          <CardTitle>{t.draft}</CardTitle>
          {letter ? (
            <div className="space-y-3">
              <Textarea aria-label={t.draft} rows={18} value={letter} onChange={(e) => setLetter(e.target.value)} />
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="ghost" size="sm" onClick={copyLetter}>{copied ? t.copied : t.copy}</Button>
                <p className="text-xs text-slate-500">{t.editHint}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">{t.editHint}</p>
          )}
        </Card>
      </div>
    </>
  );
}

export default MotivationLetterPage;
