// PDF export for CVs. Uses jsPDF (client-side only, no server, no uploads).
// Plain, ATS-friendly layout: single column, standard fonts, selectable text.
// No compatibility guarantee is made: ATS parsing varies by system.

import { jsPDF } from 'jspdf';
import type { Resume } from '../../types/models';

export async function exportResumePdf(resume: Resume): Promise<void> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const margin = 18;
  const pageWidth = doc.internal.pageSize.getWidth();
  const maxWidth = pageWidth - margin * 2;
  const pageHeight = doc.internal.pageSize.getHeight();
  let y = margin;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const heading = (text: string) => {
    ensureSpace(10);
    y += 3;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(11, 27, 56);
    doc.text(text.toUpperCase(), margin, y);
    y += 1.5;
    doc.setDrawColor(200, 210, 225);
    doc.line(margin, y, pageWidth - margin, y);
    y += 5;
  };

  const paragraph = (text: string, opts: { bold?: boolean; size?: number; color?: [number, number, number] } = {}) => {
    doc.setFont('helvetica', opts.bold ? 'bold' : 'normal');
    doc.setFontSize(opts.size ?? 10);
    doc.setTextColor(...(opts.color ?? [30, 41, 59]));
    const lines = doc.splitTextToSize(text, maxWidth) as string[];
    lines.forEach((line) => {
      ensureSpace(5);
      doc.text(line, margin, y);
      y += 4.8;
    });
  };

  // Header
  paragraph(resume.personal.fullName || 'Your Name', { bold: true, size: 18, color: [11, 27, 56] });
  if (resume.personal.headline) paragraph(resume.personal.headline, { size: 11, color: [31, 94, 255] });
  const contact = [resume.personal.email, resume.personal.phone, resume.personal.location, resume.personal.linkedin]
    .filter(Boolean)
    .join('  |  ');
  if (contact) paragraph(contact, { size: 9, color: [71, 85, 105] });

  if (resume.summary) {
    heading('Professional Summary');
    paragraph(resume.summary);
  }

  if (resume.experience.length) {
    heading('Experience');
    resume.experience.forEach((e) => {
      paragraph(`${e.role}${e.company ? ` — ${e.company}` : ''}`, { bold: true });
      paragraph(`${e.startDate} – ${e.endDate}${e.location ? ` · ${e.location}` : ''}`, { size: 9, color: [100, 116, 139] });
      e.bullets.filter(Boolean).forEach((b) => paragraph(`•  ${b}`));
      y += 2;
    });
  }

  if (resume.education.length) {
    heading('Education');
    resume.education.forEach((e) => {
      paragraph(`${e.degree}${e.field ? `, ${e.field}` : ''} — ${e.institution}`, { bold: true });
      paragraph(`${e.startYear} – ${e.endYear}`, { size: 9, color: [100, 116, 139] });
      if (e.details) paragraph(e.details);
      y += 2;
    });
  }

  if (resume.skills.length) {
    heading('Skills');
    paragraph(resume.skills.join(' • '));
  }

  if (resume.certifications.length) {
    heading('Certifications');
    resume.certifications.forEach((c) => paragraph(`•  ${c}`));
  }

  if (resume.projects.length) {
    heading('Projects');
    resume.projects.forEach((p) => {
      paragraph(p.name, { bold: true });
      if (p.description) paragraph(p.description);
    });
  }

  const safeName = (resume.title || 'cv').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  doc.save(`${safeName || 'cv'}.pdf`);
}
