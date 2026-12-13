import { ExternalLink, Mail } from 'lucide-react';
import { Badge, ButtonLink, Card, CardTitle, DemoNotice, PageHeader } from '../components/ui';

const LAYOUT = [
  ['Left sidebar', 'Compose button, Inbox, Starred, Snoozed, Sent, Drafts, All Mail, Spam, Trash, and your labels.'],
  ['Top search bar', 'Searches all mail. Click the arrow at its right for filters such as sender, subject and attachments.'],
  ['Message list', 'Your mail. Click a row to read it. Checkboxes select several messages for archive, label or delete.'],
  ['Toolbar', 'Archive, report spam, delete, mark as unread, snooze, move to a label.'],
  ['Settings (gear icon)', 'Signature, Undo send, language, filters, and canned responses (templates).'],
];

const OPERATORS = [
  ['from:name@company.com', 'Mail from a specific sender'],
  ['subject:"CV"', 'Subject contains a phrase'],
  ['has:attachment', 'Mail that has any attachment'],
  ['filename:pdf', 'Attachments with a PDF file name'],
  ['after:2026/01/01', 'Mail received after a date'],
  ['label:applications', 'Mail with a label you created'],
  ['is:starred', 'Starred mail only'],
  ['-newsletter', 'Excludes a word'],
];

const CV_STEPS = [
  'Download your CV from TalentIQ as PDF. Name the file clearly, for example Firstname-Lastname-CV.pdf.',
  'Click Compose in Gmail and add the recipient. Use the company’s address from the job advert.',
  'Write a subject that names the role and your name, for example “Application – Project Engineer – Firstname Lastname”.',
  'Keep the message short: one line on why you are applying, then your CV is attached.',
  'Click the paperclip icon, choose your PDF, check it opened correctly in the attachment preview, and send.',
  'Use the send arrow to pick Schedule send if you want the email to leave at a set time.',
];

export function EmailGuidePage() {
  return (
    <>
      <PageHeader
        eyebrow="Email & Gmail"
        title="Send your CV with Gmail"
        description="How Gmail is laid out, how to search your mail, and how to send a CV cleanly. TalentIQ prepares the text and file; you send the email yourself."
        actions={
          <ButtonLink to="/app/cv" variant="secondary">
            Go to CV Studio
          </ButtonLink>
        }
      />

      <DemoNotice>
        Gmail is a separate service. Its menus and labels can change over time, so the names below describe the usual layout. TalentIQ does not
        connect to your Gmail account and never sends email for you.
      </DemoNotice>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle>
            <span className="flex items-center gap-2"><Mail className="h-4 w-4 text-brand-600" /> How Gmail is structured</span>
          </CardTitle>
          <dl className="space-y-3">
            {LAYOUT.map(([term, def]) => (
              <div key={term} className="grid grid-cols-[130px_minmax(0,1fr)] gap-3 text-sm">
                <dt className="font-medium text-navy-900">{term}</dt>
                <dd className="text-slate-600">{def}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card>
          <CardTitle>Search operators</CardTitle>
          <ul className="divide-y divide-slate-100">
            {OPERATORS.map(([op, def]) => (
              <li key={op} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <code className="rounded bg-slate-100 px-2 py-0.5 text-xs text-navy-900">{op}</code>
                <span className="text-slate-600">{def}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-slate-500">Combine them in the search bar, for example: <code>to:hr@company.com has:attachment</code></p>
        </Card>

        <Card className="lg:col-span-2">
          <CardTitle>Sending a CV step by step</CardTitle>
          <ol className="grid gap-3 md:grid-cols-2">
            {CV_STEPS.map((s, i) => (
              <li key={s} className="flex gap-3 text-sm text-slate-700">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-600">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        </Card>

        <Card>
          <CardTitle>Useful Gmail features for job applications</CardTitle>
          <ul className="space-y-2 text-sm text-slate-700">
            <li><Badge tone="brand">Signature</Badge> <span className="ml-2">Settings → See all settings → General → Signature. Add your name, phone and LinkedIn.</span></li>
            <li><Badge tone="brand">Templates</Badge> <span className="ml-2">Settings → Advanced → Templates. Save your application email once and reuse it.</span></li>
            <li><Badge tone="brand">Labels</Badge> <span className="ml-2">Create an “Applications” label and file replies there.</span></li>
            <li><Badge tone="brand">Snooze</Badge> <span className="ml-2">Set a follow-up reminder for a week after applying.</span></li>
          </ul>
        </Card>

        <Card>
          <CardTitle>Open Gmail</CardTitle>
          <p className="mb-4 text-sm text-slate-600">Open Gmail in a new tab to practise the steps above. Nothing in TalentIQ is linked to your account.</p>
          <a href="https://mail.google.com/" target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-500">
            Open Gmail <ExternalLink className="h-4 w-4" />
          </a>
        </Card>
      </div>
    </>
  );
}

export default EmailGuidePage;
