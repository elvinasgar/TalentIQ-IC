import { useMemo, useState } from 'react';
import { Button, Card, DemoNotice, EmptyState, Field, PageHeader, Select, Textarea } from '../components/ui';
import { useCopy, useLanguage } from '../i18n/useLanguage';
import { useStored } from '../hooks/useStored';
import { repositories } from '../services/repositories';
import { buildFollowUpEmail, daysSince } from '../services/career/followUp';
import { buildGmailComposeUrl } from '../services/export/gmail';
import type { Application } from '../types/models';

const EN = {
  eyebrow: 'Job search',
  title: 'Follow-up assistant',
  description: 'Find applications that have had no reply for a while, and draft a short, polite follow-up.',
  demo: 'Draft templates only. TalentIQ does not send e-mail. Review and edit every draft, then send it from your own mailbox.',
  waitLabel: 'Follow up after',
  days: (n: number) => `${n} days`,
  noneTitle: 'Nothing to follow up yet',
  noneText: 'Applications with status "Applied" or "Under review" appear here after the chosen number of days. Add dates in the Application Tracker.',
  appliedOn: 'Applied',
  daysAgo: (n: number) => `${n} days ago`,
  draft: 'Create draft',
  hideDraft: 'Hide draft',
  subject: 'Subject',
  body: 'Message',
  copy: 'Copy',
  gmail: 'Open in Gmail',
  copied: 'Copied.',
  name: 'Your name is taken from your profile in Settings.',
};

const AZ: typeof EN = {
  eyebrow: 'İş axtarışı',
  title: 'Geri əlaqə köməkçisi',
  description: 'Uzun müddət cavab gəlməyən müraciətləri tapın və qısa, nəzakətli geri əlaqə mesajı hazırlayın.',
  demo: 'Yalnız mesaj şablonlarıdır. TalentIQ e-poçt göndərmir. Hər mesajı oxuyub redaktə edin, sonra öz poçtunuzdan göndərin.',
  waitLabel: 'Bundan sonra geri əlaqə',
  days: (n: number) => `${n} gün`,
  noneTitle: 'Hələ geri əlaqə lazım deyil',
  noneText: 'Statusu "Göndərilib" və ya "Baxılır" olan müraciətlər seçilmiş gün sayından sonra burada görünür. Tarixləri Müraciət izləyicidə əlavə edin.',
  appliedOn: 'Göndərilib',
  daysAgo: (n: number) => `${n} gün əvvəl`,
  draft: 'Mesaj hazırla',
  hideDraft: 'Mesajı gizlət',
  subject: 'Mövzu',
  body: 'Mətn',
  copy: 'Kopyala',
  gmail: 'Gmail-də aç',
  copied: 'Kopyalandı.',
  name: 'Adınız Parametrlərdəki profildən götürülür.',
};

const WAITING: Application['status'][] = ['applied', 'under-review'];

export function FollowUpPage() {
  const t = useCopy({ en: EN, az: AZ });
  const [lang] = useLanguage();
  const apps = useStored(() => repositories.applications.list());
  const profile = useStored(() => repositories.profile.get());
  const resumes = useStored(() => repositories.resumes.list());
  const [threshold, setThreshold] = useState(7);
  const [openId, setOpenId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, { subject: string; body: string }>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const due = useMemo(
    () =>
      apps
        .filter((a) => WAITING.includes(a.status) && a.appliedDate)
        .map((a) => ({ app: a, days: daysSince(a.appliedDate) ?? -1 }))
        .filter((x) => x.days >= threshold)
        .sort((a, b) => b.days - a.days),
    [apps, threshold],
  );

  const name = profile.fullName || resumes[0]?.personal.fullName || '';

  const openDraft = (app: Application) => {
    if (openId === app.id) {
      setOpenId(null);
      return;
    }
    if (!drafts[app.id]) {
      const draft = buildFollowUpEmail({ lang, candidateName: name, company: app.company, position: app.position, appliedDate: app.appliedDate });
      setDrafts((d) => ({ ...d, [app.id]: draft }));
    }
    setOpenId(app.id);
  };

  const updateDraft = (id: string, patch: Partial<{ subject: string; body: string }>) => {
    setDrafts((d) => ({ ...d, [id]: { ...d[id], ...patch } }));
  };

  const copy = (id: string) => {
    const d = drafts[id];
    if (!d) return;
    navigator.clipboard?.writeText(`${d.subject}\n\n${d.body}`).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.title} description={t.description} />
      <DemoNotice>{t.demo}</DemoNotice>

      <Card className="mt-6">
        <Field id="followup-days" label={t.waitLabel} hint={t.name}>
          <Select id="followup-days" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="sm:max-w-xs">
            {[3, 7, 14].map((n) => (
              <option key={n} value={n}>{t.days(n)}</option>
            ))}
          </Select>
        </Field>
      </Card>

      <div className="mt-6">
        {due.length === 0 ? (
          <EmptyState title={t.noneTitle} description={t.noneText} />
        ) : (
          <ul className="space-y-4">
            {due.map(({ app, days }) => {
              const draft = drafts[app.id];
              const open = openId === app.id;
              return (
                <li key={app.id}>
                  <Card>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-navy-950">{app.position || '—'} · {app.company || '—'}</p>
                        <p className="text-xs text-slate-500">{t.appliedOn}: {app.appliedDate} · {t.daysAgo(days)}</p>
                      </div>
                      <Button variant="secondary" size="sm" aria-expanded={open} onClick={() => openDraft(app)}>
                        {open ? t.hideDraft : t.draft}
                      </Button>
                    </div>

                    {open && draft && (
                      <div className="mt-4 space-y-3 border-t border-slate-200 pt-4">
                        <Field id={`subj-${app.id}`} label={t.subject}>
                          <input
                            id={`subj-${app.id}`}
                            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                            value={draft.subject}
                            onChange={(e) => updateDraft(app.id, { subject: e.target.value })}
                          />
                        </Field>
                        <Field id={`body-${app.id}`} label={t.body}>
                          <Textarea id={`body-${app.id}`} rows={9} value={draft.body} onChange={(e) => updateDraft(app.id, { body: e.target.value })} />
                        </Field>
                        <div className="flex flex-wrap items-center gap-2">
                          <Button variant="ghost" size="sm" onClick={() => copy(app.id)}>{copiedId === app.id ? t.copied : t.copy}</Button>
                          <a
                            href={buildGmailComposeUrl({ subject: draft.subject, body: draft.body })}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium text-brand-600 hover:bg-brand-50"
                          >
                            {t.gmail}
                          </a>
                        </div>
                      </div>
                    )}
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}

export default FollowUpPage;
