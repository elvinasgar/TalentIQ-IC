import { useMemo } from 'react';
import { Badge, ButtonLink, Card, CardTitle, DemoNotice, EmptyState, Field, PageHeader, ProgressBar, Select, scoreTone } from '../components/ui';
import { useCopy } from '../i18n/useLanguage';
import { useResumeChoice } from '../hooks/useResumeChoice';
import { cvToPlainText } from '../services/analysis/aiPrompt';
import { compareCvWithVacancy } from '../services/analysis/vacancyMatcher';
import { SAMPLE_VACANCIES } from '../data/sampleVacancies';

const EN = {
  eyebrow: 'Career growth',
  title: 'Skill gap analyzer',
  description: 'See how your CV compares with sample roles and which skills to develop first.',
  noCvTitle: 'Create a CV first',
  noCvText: 'The analyzer reads a CV from CV Studio.',
  cvLabel: 'CV to analyze',
  demo: 'Rule-based comparison against fictional sample roles. It shows keyword and skill overlap only, not a guarantee of any job.',
  byRole: 'Match by role',
  topGaps: 'Skills to develop most often',
  topGapsHint: 'Skills that appear in several roles and are missing from your CV. Develop them only with real experience.',
  noGaps: 'No skill gaps found in the sample roles.',
  role: 'Role',
  match: 'Match',
  gaps: 'Not in your CV',
  noRoleGaps: 'No recognised skill gaps for this role.',
  roadmap: 'Build a learning roadmap',
  count: (n: number) => `in ${n} role${n === 1 ? '' : 's'}`,
};

const AZ: typeof EN = {
  eyebrow: 'Karyera inkişafı',
  title: 'Bacarıq boşluğu analizi',
  description: 'CV-nizin nümunə vəzifələrlə necə uyğun gəldiyini və hansı bacarıqları əvvəl inkişaf etdirməli olduğunuzu görün.',
  noCvTitle: 'Əvvəl CV yaradın',
  noCvText: 'Analiz CV Studio-dakı CV-ni oxuyur.',
  cvLabel: 'Analiz ediləcək CV',
  demo: 'Uydurma nümunə vəzifələrlə qaydalara əsaslanan müqayisə. Yalnız açar söz və bacarıq üst-üstə düşməsini göstərir, heç bir iş təminatı deyil.',
  byRole: 'Vəzifə üzrə uyğunluq',
  topGaps: 'Ən çox inkişaf etdirilməli bacarıqlar',
  topGapsHint: 'Bir neçə vəzifədə görünən və CV-nizdə olmayan bacarıqlar. Yalnız real təcrübə varsa inkişaf etdirin.',
  noGaps: 'Nümunə vəzifələrdə bacarıq boşluğu tapılmadı.',
  role: 'Vəzifə',
  match: 'Uyğunluq',
  gaps: 'CV-də yoxdur',
  noRoleGaps: 'Bu vəzifə üçün tanınan bacarıq boşluğu yoxdur.',
  roadmap: 'Öyrənmə planı qurun',
  count: (n: number) => `${n} vəzifədə`,
};

export function SkillGapPage() {
  const t = useCopy({ en: EN, az: AZ });
  const { resumes, resume, selectedId, setChosenId } = useResumeChoice();

  const rows = useMemo(() => {
    if (!resume) return [];
    const cvText = cvToPlainText(resume);
    return SAMPLE_VACANCIES.map((v) => {
      const result = compareCvWithVacancy(cvText, v.text);
      const gaps = result.missingSkills.length ? result.missingSkills : result.missingKeywords.slice(0, 4);
      return { vacancy: v, overall: result.overall, gaps, skillGaps: result.missingSkills };
    }).sort((a, b) => b.overall - a.overall);
  }, [resume]);

  const topGaps = useMemo(() => {
    const counts = new Map<string, number>();
    rows.forEach((r) => r.skillGaps.forEach((s) => counts.set(s, (counts.get(s) ?? 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
  }, [rows]);

  if (!resume) {
    return (
      <>
        <PageHeader eyebrow={t.eyebrow} title={t.title} description={t.description} />
        <EmptyState title={t.noCvTitle} description={t.noCvText} action={<ButtonLink to="/app/cv">CV Studio</ButtonLink>} />
      </>
    );
  }

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.title} description={t.description} />
      <DemoNotice>{t.demo}</DemoNotice>

      <Card className="mt-6">
        <Field id="gap-cv" label={t.cvLabel}>
          <Select id="gap-cv" value={selectedId} onChange={(e) => setChosenId(e.target.value)} className="sm:max-w-sm">
            {resumes.map((r) => (
              <option key={r.id} value={r.id}>{r.title}</option>
            ))}
          </Select>
        </Field>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Card>
          <CardTitle>{t.byRole}</CardTitle>
          <ul className="space-y-5">
            {rows.map((r) => (
              <li key={r.vacancy.id} className="min-w-0">
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <p className="min-w-0 truncate text-sm font-medium text-navy-900">{r.vacancy.title}</p>
                  <span className="shrink-0 text-sm font-semibold text-navy-950">{r.overall}</span>
                </div>
                <ProgressBar value={r.overall} tone={scoreTone(r.overall)} label={`${t.match}: ${r.vacancy.title}`} />
                <p className="mt-2 text-xs text-slate-500">
                  <span className="font-medium text-slate-600">{t.gaps}:</span>{' '}
                  {r.gaps.length ? r.gaps.join(', ') : t.noRoleGaps}
                </p>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardTitle>{t.topGaps}</CardTitle>
          <p className="mb-3 text-xs text-slate-500">{t.topGapsHint}</p>
          {topGaps.length ? (
            <div className="flex flex-wrap gap-1.5">
              {topGaps.map(([skill, n]) => (
                <Badge key={skill} tone="warning">{skill} · {t.count(n)}</Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">{t.noGaps}</p>
          )}
          <div className="mt-6">
            <ButtonLink to="/app/roadmap" variant="secondary">{t.roadmap}</ButtonLink>
          </div>
        </Card>
      </div>
    </>
  );
}

export default SkillGapPage;
