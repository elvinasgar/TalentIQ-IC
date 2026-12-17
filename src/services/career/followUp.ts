// Follow-up e-mail templates. Rule-based templates (demo), written for the candidate to review and edit.
// TalentIQ never sends mail. The Gmail hand-off only opens a pre-filled draft.
import type { Lang } from '../../i18n/useLanguage';

export function daysSince(isoDate: string, today = new Date()): number | null {
  const m = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const from = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const to = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((to.getTime() - from.getTime()) / 86_400_000);
}

export function buildFollowUpEmail(opts: {
  lang: Lang;
  candidateName: string;
  company: string;
  position: string;
  appliedDate: string;
}): { subject: string; body: string } {
  const name = opts.candidateName || '';
  const company = opts.company || '';
  const position = opts.position || '';
  if (opts.lang === 'az') {
    return {
      subject: `${position} vəzifəsi üzrə müraciət barədə - ${name}`.trim(),
      body: [
        'Hörmətli işə götürmə komandası,',
        '',
        `${opts.appliedDate} tarixində ${position} vəzifəsinə müraciət etmişdim və bu müraciətlə bağlı marağımı yenidən bildirmək istəyirəm.`,
        '',
        `${company ? company + ' şirkətində' : 'Komandanızda'} necə töhfə verə biləcəyim barədə ətraflı danışmaqdan məmnuniyyət duyaram. Müraciətimin hazırkı vəziyyəti barədə məlumat ala bilərəmmi?`,
        '',
        'Vaxtınıza görə təşəkkür edirəm.',
        '',
        'Hörmətlə,',
        name,
      ].join('\n'),
    };
  }
  return {
    subject: `Following up on ${position} application – ${name}`.trim(),
    body: [
      'Dear Hiring Team,',
      '',
      `I applied for the ${position} position on ${opts.appliedDate} and wanted to reiterate my interest in the role.`,
      '',
      `I would welcome the chance to discuss how I could contribute${company ? ' at ' + company : ' to your team'}. Could you let me know where my application stands?`,
      '',
      'Thank you for your time.',
      '',
      'Kind regards,',
      name,
    ].join('\n'),
  };
}
