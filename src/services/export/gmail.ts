// Gmail hand-off. Gmail's compose URL can pre-fill recipient, subject and body,
// but it CANNOT attach a file from a link. The user downloads the PDF/DOCX first,
// then attaches it in Gmail. TalentIQ never sends mail itself.

export interface GmailDraftInput {
  to?: string;
  subject: string;
  body: string;
}

export function buildGmailComposeUrl({ to = '', subject, body }: GmailDraftInput): string {
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to,
    su: subject,
    body,
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}

export function defaultCvEmail(name: string, role: string): { subject: string; body: string } {
  const subject = `Application – ${role || 'CV'} – ${name}`.trim();
  const body = [
    'Dear Hiring Team,',
    '',
    `Please find my CV attached for the ${role || 'position'}.`,
    '',
    'I would welcome the opportunity to discuss how my experience can support your team.',
    '',
    'Kind regards,',
    name,
  ].join('\n');
  return { subject, body };
}
