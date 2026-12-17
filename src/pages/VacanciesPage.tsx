import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Card, DemoNotice, PageHeader } from '../components/ui';
import { useCopy, useLanguage } from '../i18n/useLanguage';
import { repositories } from '../services/repositories';
import { newId, nowIso } from '../services/utils/ids';
import { SAMPLE_VACANCIES, type SampleVacancy } from '../data/sampleVacancies';
import type { JobDescription } from '../types/models';

const EN = {
  eyebrow: 'Job search',
  title: 'Vacancies',
  description: 'Browse sample vacancies from several professions. Save one to compare it with your CV.',
  demo: 'These vacancies are fictional and exist only to demonstrate the tools. They are not real postings.',
  all: 'All fields',
  show: 'Show full text',
  hide: 'Hide text',
  save: 'Save and compare with my CV',
};

const AZ: typeof EN = {
  eyebrow: 'İş axtarışı',
  title: 'Vakansiyalar',
  description: 'Müxtəlif peşələr üzrə nümunə vakansiyalara baxın. Birini seçib CV-nizlə müqayisə edin.',
  demo: 'Bu vakansiyalar uydurmadır və yalnız alətləri göstərmək üçündür. Real elanlar deyil.',
  all: 'Bütün sahələr',
  show: 'Tam mətni göstər',
  hide: 'Mətni gizlət',
  save: 'Saxla və CV-mlə müqayisə et',
};

const FIELD_LABELS_AZ: Record<string, string> = {
  Healthcare: 'Səhiyyə',
  Finance: 'Maliyyə',
  Marketing: 'Marketinq',
  Sales: 'Satış',
  Technology: 'Texnologiya',
  Education: 'Təhsil',
  'Human resources': 'İnsan resursları',
  Construction: 'Tikinti',
};

export function VacanciesPage() {
  const t = useCopy({ en: EN, az: AZ });
  const [lang] = useLanguage();
  const navigate = useNavigate();
  const [field, setField] = useState('all');
  const [openId, setOpenId] = useState<string | null>(null);

  const fields = useMemo(() => [...new Set(SAMPLE_VACANCIES.map((v) => v.field))], []);
  const visible = SAMPLE_VACANCIES.filter((v) => field === 'all' || v.field === field);
  const fieldLabel = (f: string) => (lang === 'az' ? FIELD_LABELS_AZ[f] ?? f : f);

  const saveAndCompare = (v: SampleVacancy) => {
    const job: JobDescription = {
      id: newId(),
      title: v.title.replace(/ \(sample\)$/, ''),
      company: lang === 'az' ? 'Nümunə (uydurma)' : 'Sample (fictional)',
      text: v.text,
      sourceUrl: '',
      createdAt: nowIso(),
    };
    repositories.jobs.upsert(job);
    navigate('/app/jobs');
  };

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.title} description={t.description} />
      <DemoNotice>{t.demo}</DemoNotice>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Field filter">
        {['all', ...fields].map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={field === f}
            onClick={() => setField(f)}
            className={`h-8 rounded-full px-3 text-xs font-medium ring-1 ring-inset transition-colors ${
              field === f ? 'bg-navy-900 text-white ring-navy-900' : 'bg-white text-slate-600 ring-slate-300 hover:bg-slate-50'
            }`}
          >
            {f === 'all' ? t.all : fieldLabel(f)}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {visible.map((v) => {
          const open = openId === v.id;
          const title = v.title.replace(/ \(sample\)$/, '');
          return (
            <Card key={v.id} className="flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-base font-semibold text-navy-950">{title}</h2>
                <Badge tone="neutral">{fieldLabel(v.field)}</Badge>
              </div>
              <p className={`mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600 ${open ? '' : 'line-clamp-3'}`}>{v.text}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="ghost" size="sm" onClick={() => setOpenId(open ? null : v.id)} aria-expanded={open}>
                  {open ? t.hide : t.show}
                </Button>
                <Button size="sm" onClick={() => saveAndCompare(v)}>{t.save}</Button>
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}

export default VacanciesPage;
