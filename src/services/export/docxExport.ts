// DOCX export (client-side, via the `docx` package). Photos are not embedded in
// the Word file; they stay in the on-screen and PDF versions.

import { AlignmentType, Document, HeadingLevel, Packer, Paragraph, TextRun, BorderStyle } from 'docx';
import type { Resume } from '../../types/models';

const heading = (text: string) =>
  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 280, after: 100 },
    border: { bottom: { color: 'C8D2E1', space: 2, style: BorderStyle.SINGLE, size: 6 } },
    children: [new TextRun({ text: text.toUpperCase(), bold: true, size: 22, color: '0B1B38' })],
  });

const line = (text: string, opts: { bold?: boolean; size?: number; color?: string } = {}) =>
  new Paragraph({
    spacing: { after: 60 },
    children: [new TextRun({ text, bold: opts.bold, size: opts.size ?? 20, color: opts.color ?? '1E293B' })],
  });

const bullet = (text: string) =>
  new Paragraph({ bullet: { level: 0 }, spacing: { after: 40 }, children: [new TextRun({ text, size: 20, color: '1E293B' })] });

export async function buildResumeDocx(resume: Resume): Promise<Blob> {
  const children: Paragraph[] = [];

  children.push(
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { after: 60 },
      children: [new TextRun({ text: resume.personal.fullName || 'Your Name', bold: true, size: 36, color: '0B1B38' })],
    }),
  );
  if (resume.personal.headline) children.push(line(resume.personal.headline, { size: 22, color: '1F5EFF' }));
  const contact = [resume.personal.email, resume.personal.phone, resume.personal.location, resume.personal.linkedin].filter(Boolean).join('  |  ');
  if (contact) children.push(line(contact, { size: 18, color: '475569' }));

  if (resume.summary) {
    children.push(heading(resume.template === 'academic' ? 'Research Profile' : 'Professional Summary'));
    children.push(line(resume.summary));
  }

  if (resume.experience.length) {
    children.push(heading('Experience'));
    resume.experience.forEach((e) => {
      children.push(line(`${e.role || 'Role'}${e.company ? ` — ${e.company}` : ''}`, { bold: true }));
      children.push(line([e.startDate, e.endDate].filter(Boolean).join(' – ') + (e.location ? ` · ${e.location}` : ''), { size: 18, color: '64748B' }));
      e.bullets.filter(Boolean).forEach((b) => children.push(bullet(b)));
    });
  }

  if (resume.education.length) {
    children.push(heading('Education'));
    resume.education.forEach((e) => {
      children.push(line([e.degree, e.field].filter(Boolean).join(', ') + (e.institution ? ` — ${e.institution}` : ''), { bold: true }));
      if (e.startYear || e.endYear) children.push(line([e.startYear, e.endYear].filter(Boolean).join(' – '), { size: 18, color: '64748B' }));
      if (e.details) children.push(line(e.details));
    });
  }

  if (resume.skills.length) {
    children.push(heading('Skills'));
    children.push(line(resume.skills.join(' • ')));
  }

  if (resume.certifications.length) {
    children.push(heading('Certifications'));
    resume.certifications.forEach((c) => children.push(bullet(c)));
  }

  if (resume.projects.length) {
    children.push(heading('Projects'));
    resume.projects.forEach((p) => {
      children.push(line(p.name, { bold: true }));
      if (p.description) children.push(line(p.description));
    });
  }

  resume.extraSections
    .filter((x) => x.title.trim() || x.body.trim())
    .forEach((x) => {
      children.push(heading(x.title || 'Additional information'));
      x.body.split('\n').filter(Boolean).forEach((l) => children.push(line(l)));
    });

  const doc = new Document({
    creator: 'TalentIQ by IndustrCons',
    title: resume.title,
    sections: [{ properties: {}, children }],
  });
  return Packer.toBlob(doc);
}

export async function downloadResumeDocx(resume: Resume): Promise<void> {
  const blob = await buildResumeDocx(resume);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeName(resume.title)}.docx`;
  a.click();
  URL.revokeObjectURL(url);
}

export function safeName(title: string): string {
  return (title || 'cv').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'cv';
}
