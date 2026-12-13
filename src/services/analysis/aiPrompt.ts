// Builds a ready-to-paste review prompt. TalentIQ does NOT call any AI service here:
// the user copies the text into an AI assistant of their choice, so their CV is only
// shared if they decide to do so.

import type { Resume, ReviewLens } from '../../types/models';

export function cvToPlainText(r: Resume): string {
  const lines: string[] = [];
  lines.push(r.personal.fullName, r.personal.headline, [r.personal.email, r.personal.phone, r.personal.location, r.personal.linkedin].filter(Boolean).join(' | '));
  if (r.summary) lines.push('', 'SUMMARY', r.summary);
  if (r.experience.length) {
    lines.push('', 'EXPERIENCE');
    r.experience.forEach((e) => {
      lines.push(`${e.role} — ${e.company} (${e.startDate} – ${e.endDate})`);
      e.bullets.filter(Boolean).forEach((b) => lines.push(`- ${b}`));
    });
  }
  if (r.education.length) {
    lines.push('', 'EDUCATION');
    r.education.forEach((e) => lines.push(`${e.degree} ${e.field} — ${e.institution} (${e.startYear}–${e.endYear})`));
  }
  if (r.skills.length) lines.push('', 'SKILLS', r.skills.join(', '));
  if (r.certifications.length) lines.push('', 'CERTIFICATIONS', r.certifications.join(', '));
  if (r.projects.length) {
    lines.push('', 'PROJECTS');
    r.projects.forEach((p) => lines.push(`${p.name}: ${p.description}`));
  }
  r.extraSections.filter((x) => x.title || x.body).forEach((x) => lines.push('', x.title.toUpperCase(), x.body));
  return lines.join('\n');
}

const LENS_TEXT: Record<ReviewLens, string> = {
  ats: 'Review this CV the way an Applicant Tracking System would parse it. Point out anything that could be misread (layout, headings, dates, skills), and which keywords for the target role are missing. Do not promise that any system will accept it.',
  hr: 'Review this CV the way an HR screener does in the first 30 seconds. Say whether the candidate’s role, level and contact details are clear, and what would make them stand out.',
  'hiring-manager': 'Review this CV as a project or hiring manager would. Focus on scope, responsibility, decisions made and measurable results. Say where the claims are vague.',
};

export function buildAiReviewPrompt(resume: Resume, lens: ReviewLens): string {
  return [
    'You are reviewing a CV. Be specific and honest.',
    '',
    `Target role: ${resume.targetRole || 'not stated'}`,
    LENS_TEXT[lens],
    '',
    'Rules:',
    '- Do not invent experience, qualifications or results. If something is missing, say so and ask for it.',
    '- Separate what is already evidenced in the CV from what the candidate should develop.',
    '- Give at most 5 prioritised improvements, each with a short reason.',
    '',
    '--- CV ---',
    cvToPlainText(resume),
  ].join('\n');
}
