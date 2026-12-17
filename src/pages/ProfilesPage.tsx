import { useMemo, useState } from 'react';
import { Button, ButtonLink, Card, CardTitle, DemoNotice, EmptyState, Field, PageHeader, Textarea } from '../components/ui';
import { useCopy, useLanguage } from '../i18n/useLanguage';
import { useResumeChoice } from '../hooks/useResumeChoice';
import { useStored } from '../hooks/useStored';
import { repositories } from '../services/repositories';
import { githubReadme, linkedinAbout, linkedinHeadline } from '../services/career/profileTemplates';

const EN = {
  eyebrow: 'Career growth',
  title: 'LinkedIn and GitHub',
  description: 'Drafts for your LinkedIn headline and About section, and a GitHub profile README, built from your CV.',
  demo: 'Text drafts only. TalentIQ does not connect to LinkedIn or GitHub. Check every line before you paste it into your profile.',
  noCvTitle: 'Create a CV first',
  noCvText: 'Profile drafts are built from a CV in CV Studio.',
  cv: 'CV to use',
  headline: 'LinkedIn headline',
  about: 'LinkedIn About',
  readme: 'GitHub profile README',
  copy: 'Copy',
  copied: 'Copied.',
};

const AZ: typeof EN = {
  eyebrow: 'Karyera inkişafı',
  title: 'LinkedIn və GitHub',
  description: 'CV-nizə əsaslanan LinkedIn başlığı, "Haqqımda" bölməsi və GitHub profil README mətnləri.',
  demo: 'Yalnız mətn qaralamalarıdır. TalentIQ LinkedIn və ya GitHub-a qoşulmur. Profilinizə yapışdırmazdan əvvəl hər sətri yoxlayın.',
  noCvTitle: 'Əvvəl CV yaradın',
  noCvText: 'Profil mətnləri CV Studio-dakı CV-dən hazırlanır.',
  cv: 'İstifadə ediləcək CV',
  headline: 'LinkedIn başlığı',
  about: 'LinkedIn "Haqqımda"',
  readme: 'GitHub profil README',
  copy: 'Kopyala',
  copied: 'Kopyalandı.',
};

export function ProfilesPage() {
  const t = useCopy({ en: EN, az: AZ });
  const [lang] = useLanguage();
  const { resumes, resume, selectedId, setChosenId } = useResumeChoice();
  const profile = useStored(() => repositories.profile.get());
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const generated = useMemo(() => {
    if (!resume) return null;
    return {
      headline: linkedinHeadline(resume, profile),
      about: linkedinAbout(resume, profile, lang),
      readme: githubReadme(resume, profile),
    };
  }, [resume, profile, lang]);

  if (!resume || !generated) {
    return (
      <>
        <PageHeader eyebrow={t.eyebrow} title={t.title} description={t.description} />
        <EmptyState title={t.noCvTitle} description={t.noCvText} action={<ButtonLink to="/app/cv">CV Studio</ButtonLink>} />
      </>
    );
  }

  // Keep edits per CV: the key includes the CV id so switching CVs shows its own drafts.
  const valueFor = (key: 'headline' | 'about' | 'readme') => edits[`${resume.id}:${key}`] ?? generated[key];
  const setValue = (key: 'headline' | 'about' | 'readme', value: string) => setEdits((e) => ({ ...e, [`${resume.id}:${key}`]: value }));

  const copy = (key: string, value: string) => {
    navigator.clipboard?.writeText(value).then(() => {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    });
  };

  const blocks: { key: 'headline' | 'about' | 'readme'; label: string; rows: number }[] = [
    { key: 'headline', label: t.headline, rows: 2 },
    { key: 'about', label: t.about, rows: 9 },
    { key: 'readme', label: t.readme, rows: 16 },
  ];

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.title} description={t.description} />
      <DemoNotice>{t.demo}</DemoNotice>

      <Card className="mt-6">
        <Field id="profile-cv" label={t.cv}>
          <select id="profile-cv" value={selectedId} onChange={(e) => setChosenId(e.target.value)} className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm sm:max-w-sm">
            {resumes.map((r) => (
              <option key={r.id} value={r.id}>{r.title}</option>
            ))}
          </select>
        </Field>
      </Card>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        {blocks.map((b) => (
          <Card key={b.key} className={b.key === 'readme' ? 'xl:col-span-2' : ''}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <CardTitle>{b.label}</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => copy(b.key, valueFor(b.key))}>
                {copiedKey === b.key ? t.copied : t.copy}
              </Button>
            </div>
            <Textarea aria-label={b.label} rows={b.rows} value={valueFor(b.key)} onChange={(e) => setValue(b.key, e.target.value)} />
          </Card>
        ))}
      </div>
    </>
  );
}

export default ProfilesPage;
