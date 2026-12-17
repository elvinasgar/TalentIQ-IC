import { useMemo } from 'react';
import { Card, CardTitle, DemoNotice, EmptyState, PageHeader } from '../components/ui';
import { useCopy } from '../i18n/useLanguage';
import { useStored } from '../hooks/useStored';
import { repositories } from '../services/repositories';
import { analysisHistory, countByStatus, monthlyApplications, progressRate } from '../services/analysis/careerStats';
import { STATUS_ORDER } from './TrackerPage';

const EN = {
  eyebrow: 'Career growth',
  title: 'Career statistics',
  description: 'Your application and CV progress, calculated from data saved in this browser.',
  demo: 'Calculated only from your own tracker and CV analyses. Nothing is compared with other users.',
  sent: 'Sent applications',
  progressed: 'Moved past “Applied”',
  interviews: 'Interviews and assessments',
  offers: 'Offers',
  byStatus: 'Applications by status',
  byMonth: 'Applications per month (last 6 months)',
  cvHistory: 'CV analysis scores over time',
  noData: 'Add applications or run a CV analysis to see statistics here.',
  noRate: '—',
  noScores: 'No CV analyses saved yet.',
};

const AZ: typeof EN = {
  eyebrow: 'Karyera inkişafı',
  title: 'Karyera statistikası',
  description: 'Müraciət və CV irəliləyişiniz bu brauzerdə saxlanılan məlumatlardan hesablanır.',
  demo: 'Yalnız öz izləyicinizdən və CV analizlərinizdən hesablanır. Heç nə digər istifadəçilərlə müqayisə olunmur.',
  sent: 'Göndərilmiş müraciətlər',
  progressed: '"Göndərilib" mərhələsini keçənlər',
  interviews: 'Müsahibə və qiymətləndirmə',
  offers: 'Təkliflər',
  byStatus: 'Statusa görə müraciətlər',
  byMonth: 'Ayda müraciətlər (son 6 ay)',
  cvHistory: 'CV analiz balları zamanla',
  noData: 'Statistikanı görmək üçün müraciət əlavə edin və ya CV analizi aparın.',
  noRate: '—',
  noScores: 'Hələ saxlanılmış CV analizi yoxdur.',
};

export function AnalyticsPage() {
  const t = useCopy({ en: EN, az: AZ });
  const apps = useStored(() => repositories.applications.list());
  const analyses = useStored(() => repositories.analyses.list());

  const counts = useMemo(() => countByStatus(apps), [apps]);
  const sent = apps.filter((a) => a.status !== 'saved').length;
  const rate = progressRate(apps);
  const monthly = useMemo(() => monthlyApplications(apps, 6), [apps]);
  const history = useMemo(() => analysisHistory(analyses), [analyses]);
  const maxStatus = Math.max(1, ...STATUS_ORDER.map((s) => counts[s.value]));
  const maxMonth = Math.max(1, ...monthly.map((m) => m.count));

  const kpis = [
    { label: t.sent, value: sent },
    { label: t.progressed, value: rate === null ? t.noRate : `${rate}%` },
    { label: t.interviews, value: counts.interview + counts.assessment },
    { label: t.offers, value: counts.offer },
  ];

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.title} description={t.description} />
      <DemoNotice>{t.demo}</DemoNotice>

      {apps.length === 0 && analyses.length === 0 ? (
        <div className="mt-6">
          <EmptyState title={t.title} description={t.noData} />
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
            {kpis.map((k) => (
              <Card key={k.label}>
                <p className="text-xs font-medium text-slate-500">{k.label}</p>
                <p className="mt-2 text-2xl font-semibold text-navy-950">{k.value}</p>
              </Card>
            ))}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card>
              <CardTitle>{t.byStatus}</CardTitle>
              <ul className="space-y-3">
                {STATUS_ORDER.map((s) => (
                  <li key={s.value} className="grid grid-cols-[7rem_1fr_2rem] items-center gap-3 text-xs">
                    <span className="truncate text-slate-600">{s.label}</span>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-brand-500" style={{ width: `${(counts[s.value] / maxStatus) * 100}%` }} />
                    </div>
                    <span className="text-right font-medium text-navy-900">{counts[s.value]}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card>
              <CardTitle>{t.byMonth}</CardTitle>
              <div className="flex h-44 items-end gap-3">
                {monthly.map((m) => (
                  <div key={m.label} className="flex flex-1 flex-col items-center gap-2">
                    <span className="text-xs font-medium text-navy-900">{m.count}</span>
                    <div className="flex w-full flex-1 items-end">
                      <div className="w-full rounded-t-md bg-brand-500" style={{ height: `${(m.count / maxMonth) * 100}%`, minHeight: m.count ? 4 : 0 }} />
                    </div>
                    <span className="text-[11px] text-slate-500">{m.label}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Card className="mt-6">
            <CardTitle>{t.cvHistory}</CardTitle>
            {history.length === 0 ? (
              <p className="text-sm text-slate-500">{t.noScores}</p>
            ) : (
              <div className="flex h-40 items-end gap-3">
                {history.map((h, i) => (
                  <div key={`${h.label}-${i}`} className="flex flex-1 flex-col items-center gap-2">
                    <span className="text-xs font-medium text-navy-900">{h.score}</span>
                    <div className="flex w-full flex-1 items-end">
                      <div className="w-full rounded-t-md bg-emerald-500" style={{ height: `${h.score}%` }} />
                    </div>
                    <span className="text-[11px] text-slate-500">{h.label}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </>
  );
}

export default AnalyticsPage;
