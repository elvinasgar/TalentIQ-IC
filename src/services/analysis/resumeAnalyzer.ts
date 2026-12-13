// LOCAL RULE-BASED CV ANALYSIS. This is NOT an AI model. Every score comes from
// the explicit criteria below, and each criterion returns a note explaining
// how its score was derived, so users can see exactly why they scored as they did.

import type { AnalysisCriterion, CriterionKey, Resume, ResumeAnalysis, ReviewLens } from '../../types/models';
import { STRONG_VERBS, WEAK_PHRASES, keywordsForRole } from '../../data/taxonomy';
import { newId, nowIso } from '../utils/ids';

const LABELS: Record<CriterionKey, string> = {
  contact: 'Contact details',
  summary: 'Professional summary',
  experience: 'Experience section',
  quantified: 'Measurable achievements',
  skills: 'Skills coverage',
  education: 'Education',
  length: 'Length',
  structure: 'Structure & completeness',
};

/**
 * Criterion weights per review lens. Each set sums to 100.
 *  - ats: parsing and keyword coverage matter most.
 *  - hr: a quick screener checks contact, clarity, education and dates.
 *  - hiring-manager: scope and measurable results matter most.
 */
export const LENS_WEIGHTS: Record<ReviewLens, Record<CriterionKey, number>> = {
  ats: { contact: 10, summary: 5, experience: 20, quantified: 10, skills: 25, education: 10, length: 10, structure: 10 },
  hr: { contact: 15, summary: 15, experience: 20, quantified: 10, skills: 10, education: 15, length: 10, structure: 5 },
  'hiring-manager': { contact: 5, summary: 10, experience: 25, quantified: 35, skills: 10, education: 5, length: 5, structure: 5 },
};

export const LENS_INFO: Record<ReviewLens, { label: string; description: string }> = {
  ats: { label: 'ATS check', description: 'How well automated systems can parse and match your CV. No compatibility is guaranteed.' },
  hr: { label: 'HR screener', description: 'A quick first-pass check: contact, clarity, dates and education.' },
  'hiring-manager': { label: 'Project / hiring manager', description: 'Scope, responsibility and measurable results.' },
};

const CRITERIA_KEYS = Object.keys(LABELS) as CriterionKey[];

const NUMBER_PATTERN = /\d|%|\$|€|₼|\bpercent\b|\bmillion\b|\bthousand\b/i;

const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

function clamp(n: number) {
  return Math.max(0, Math.min(100, Math.round(n)));
}

export function analyzeResume(resume: Resume, lens: ReviewLens = 'ats'): ResumeAnalysis {
  const bullets = resume.experience.flatMap((e) => e.bullets.filter((b) => b.trim().length > 0));
  const allText = [
    resume.summary,
    ...resume.experience.flatMap((e) => [e.role, ...e.bullets]),
    ...resume.education.map((e) => `${e.degree} ${e.field} ${e.details}`),
    ...resume.projects.map((p) => p.description),
  ].join(' ');

  const scores: Record<CriterionKey, { score: number; note: string }> = {
    contact: scoreContact(resume),
    summary: scoreSummary(resume),
    experience: scoreExperience(resume, bullets),
    quantified: scoreQuantified(bullets),
    skills: scoreSkills(resume),
    education: scoreEducation(resume),
    length: scoreLength(allText),
    structure: scoreStructure(resume),
  };

  const weights = LENS_WEIGHTS[lens];
  const criteria: AnalysisCriterion[] = CRITERIA_KEYS.map((key) => ({
    key,
    label: LABELS[key],
    weight: weights[key],
    score: clamp(scores[key].score),
    note: scores[key].note,
  }));

  const overallScore = clamp(
    criteria.reduce((sum, c) => sum + (c.score * c.weight) / 100, 0),
  );

  const layoutRisks = layoutRisksFor(resume);

  const strengths = criteria
    .filter((c) => c.score >= 75)
    .map((c) => `${c.label}: ${c.note}`);

  const weaknesses = criteria
    .filter((c) => c.score < 60)
    .map((c) => `${c.label}: ${c.note}`);

  const recommendations = buildRecommendations(resume, criteria, bullets);

  const roleKeywords = keywordsForRole(resume.targetRole || resume.personal.headline || '');
  const lowerText = allText.toLowerCase();
  const missingKeywords = roleKeywords.filter((k) => !lowerText.includes(k.toLowerCase()));

  return {
    id: newId(),
    resumeId: resume.id,
    source: 'local-rules',
    lens,
    layoutRisks,
    overallScore,
    criteria,
    strengths,
    weaknesses,
    recommendations,
    missingKeywords,
    createdAt: nowIso(),
  };
}

function scoreContact(r: Resume) {
  const fields = [r.personal.email, r.personal.phone, r.personal.location, r.personal.linkedin];
  const present = fields.filter((f) => f.trim().length > 0).length;
  return {
    score: (present / fields.length) * 100,
    note: `${present} of 4 contact fields provided (email, phone, location, LinkedIn).`,
  };
}

function scoreSummary(r: Resume) {
  const words = wordCount(r.summary);
  if (words === 0) return { score: 0, note: 'No professional summary provided.' };
  // Ideal 30–80 words. Penalise short and long summaries linearly.
  let score = words >= 30 && words <= 80 ? 100 : words < 30 ? (words / 30) * 100 : Math.max(40, 100 - (words - 80) * 2);
  const target = r.targetRole.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
  const mentionsTarget = target.some((w) => r.summary.toLowerCase().includes(w));
  if (!mentionsTarget && target.length) score -= 15;
  return {
    score,
    note: `Summary is ${words} words (ideal 30–80)${mentionsTarget ? ' and references the target role' : target.length ? ' but does not reference the target role' : ''}.`,
  };
}

function scoreExperience(r: Resume, bullets: string[]) {
  if (r.experience.length === 0) return { score: 0, note: 'No experience entries.' };
  const withEnoughBullets = r.experience.filter((e) => e.bullets.filter((b) => b.trim()).length >= 2).length;
  const avgWords = bullets.length ? bullets.reduce((s, b) => s + wordCount(b), 0) / bullets.length : 0;
  const lengthOk = avgWords >= 8 && avgWords <= 25;
  const score = 40 + (withEnoughBullets / r.experience.length) * 35 + (lengthOk ? 25 : 10);
  return {
    score,
    note: `${r.experience.length} role(s); ${withEnoughBullets} with at least two bullet points; average bullet length ${Math.round(avgWords)} words (ideal 8–25).`,
  };
}

function scoreQuantified(bullets: string[]) {
  if (bullets.length === 0) return { score: 0, note: 'No experience bullet points to measure.' };
  const quantified = bullets.filter((b) => NUMBER_PATTERN.test(b)).length;
  const ratio = quantified / bullets.length;
  // 50%+ of bullets quantified earns full marks.
  return {
    score: Math.min(1, ratio / 0.5) * 100,
    note: `${quantified} of ${bullets.length} bullet points include a number, percentage or measurable scope (full marks at 50%).`,
  };
}

function scoreSkills(r: Resume) {
  const n = r.skills.length;
  let score: number;
  if (n === 0) score = 0;
  else if (n < 5) score = 50;
  else if (n <= 12) score = 100;
  else score = 80; // long skill lists dilute relevance
  return {
    score,
    note: `${n} skills listed (ideal 5–12 focused, relevant skills).`,
  };
}

function scoreEducation(r: Resume) {
  if (r.education.length === 0) return { score: 40, note: 'No education entries.' };
  const complete = r.education.filter((e) => e.institution && e.degree).length;
  return {
    score: (complete / r.education.length) * 100,
    note: `${complete} of ${r.education.length} education entries include institution and degree.`,
  };
}

function scoreLength(text: string) {
  const words = wordCount(text);
  let score: number;
  if (words < 250) score = (words / 250) * 100;
  else if (words <= 700) score = 100;
  else score = Math.max(50, 100 - (words - 700) / 10);
  return { score, note: `About ${words} words (ideal 250–700 for a one-to-two page CV).` };
}

function scoreStructure(r: Resume) {
  const checks = [
    r.experience.length > 0,
    r.education.length > 0,
    r.skills.length > 0,
    r.summary.trim().length > 0,
    r.experience.every((e) => e.role && e.company && e.startDate),
  ];
  const passed = checks.filter(Boolean).length;
  return {
    score: (passed / checks.length) * 100,
    note: `${passed} of ${checks.length} structural checks passed (sections present, experience entries have role, company and start date).`,
  };
}

function buildRecommendations(r: Resume, criteria: AnalysisCriterion[], bullets: string[]): string[] {
  const recs: string[] = [];
  const byKey = Object.fromEntries(criteria.map((c) => [c.key, c])) as Record<CriterionKey, AnalysisCriterion>;

  if (byKey.contact.score < 100) recs.push('Add any missing contact details (email, phone, location, LinkedIn).');
  if (byKey.summary.score < 70) recs.push('Write a 30–80 word summary that names your target role and two or three core strengths.');
  if (byKey.quantified.score < 70) recs.push('Add measurable results to your bullet points: volumes, percentages, time saved, budgets or team sizes.');
  if (byKey.skills.score < 70) recs.push('List 5–12 relevant skills, prioritising those that appear in the job descriptions you are targeting.');
  if (byKey.experience.score < 70) recs.push('Give each role 2–4 bullet points that describe what you delivered, not just what you were responsible for.');
  if (byKey.education.score < 70) recs.push('Complete education entries with institution, degree and graduation year.');
  if (byKey.length.score < 70) recs.push(r.summary.length && wordCount(allTextOf(r)) > 700 ? 'Shorten the CV: remove older or less relevant bullet points.' : 'Expand the CV with more relevant detail, aiming for 250–700 words.');

  bullets.forEach((b) => {
    WEAK_PHRASES.forEach(({ phrase, suggestion }) => {
      if (phrase.test(b) && !recs.includes(suggestion)) recs.push(suggestion);
    });
  });

  const weakVerbs = bullets.filter((b) => {
    const first = b.trim().split(/\s+/)[0]?.toLowerCase() ?? '';
    return first.length > 0 && !STRONG_VERBS.includes(first);
  }).length;
  if (bullets.length && weakVerbs / bullets.length > 0.5) {
    recs.push('Start most bullet points with a strong action verb (e.g. Coordinated, Reviewed, Delivered).');
  }

  return recs.length ? recs : ['No major issues found by these rules. Tailor the CV to each job description before applying.'];
}

function allTextOf(r: Resume) {
  return [r.summary, ...r.experience.flatMap((e) => [e.role, ...e.bullets])].join(' ');
}

/** Layout choices that commonly cause problems for automated parsers. Advisory only. */
export function layoutRisksFor(resume: Resume): string[] {
  const risks: string[] = [];
  if (resume.template === 'modern') {
    risks.push('Two-column layout: some ATS parsers read the sidebar and main column in the wrong order. Consider the ATS-friendly or minimal template for applications that are parsed automatically.');
  }
  if (resume.photo && resume.photoPosition !== 'none' && resume.template !== 'ats') {
    risks.push('A photo is included. Some ATS systems and recruiters ignore images. Photos are normal in some countries and not in others, so check the local convention for your target employer.');
  }
  if (resume.attachment) {
    risks.push('An original file is attached. Make sure it is the latest version before you send it, since it may differ from the CV built here.');
  }
  return risks;
}
