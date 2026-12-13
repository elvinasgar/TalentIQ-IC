// LOCAL KEYWORD-BASED JOB MATCHING. Not an AI model.
// Rules:
//  - Skills are detected from a shared taxonomy, so the score is reproducible.
//  - A skill counts as "matched" only if it appears in the candidate's own CV text.
//  - Nothing is ever added to the CV automatically. Skills the candidate lacks are
//    listed as "to develop" and must never be claimed without real evidence.

import type { JobDescription, JobMatchResult, Resume } from '../../types/models';
import { SKILL_TAXONOMY } from '../../data/taxonomy';
import { newId, nowIso } from '../utils/ids';

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Case-insensitive whole-phrase search. */
function containsPhrase(text: string, phrase: string): boolean {
  const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegex(phrase.toLowerCase())}([^a-z0-9]|$)`, 'i');
  return pattern.test(text);
}

export function extractSkillsFrom(text: string): string[] {
  return SKILL_TAXONOMY.filter((skill) => containsPhrase(text, skill));
}

export function extractRequiredYears(jd: string): number | null {
  const matches = [...jd.matchAll(/(\d{1,2})\s*\+?\s*(?:years|yrs|year)/gi)].map((m) => Number(m[1]));
  return matches.length ? Math.max(...matches) : null;
}

export function extractEducationRequirement(jd: string): string | null {
  const m = jd.match(/\b(bachelor'?s?|master'?s?|phd|doctorate|degree in [a-z ]+|bsc|msc)\b/i);
  return m ? m[0] : null;
}

/** Estimate total years of experience from start and end months. Overlaps are counted once per role. */
export function candidateYears(resume: Resume, now = new Date()): number {
  let months = 0;
  resume.experience.forEach((e) => {
    const start = parseYearMonth(e.startDate);
    const end = e.endDate.toLowerCase() === 'present' ? now : parseYearMonth(e.endDate);
    if (start && end && end >= start) {
      months += (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth()) + 1;
    }
  });
  return Math.round((months / 12) * 10) / 10;
}

function parseYearMonth(value: string): Date | null {
  const m = value.match(/^(\d{4})-(\d{2})$/);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, 1);
}

export function matchJob(job: JobDescription, resume: Resume): JobMatchResult {
  const jd = `${job.title}\n${job.text}`;
  const cvText = [
    resume.summary,
    resume.skills.join(' '),
    ...resume.experience.flatMap((e) => [e.role, e.company, ...e.bullets]),
    ...resume.education.map((e) => `${e.degree} ${e.field} ${e.details}`),
    ...resume.certifications,
    ...resume.projects.map((p) => `${p.name} ${p.description}`),
  ].join(' ');

  const requiredSkills = extractSkillsFrom(jd);
  const matchedSkills = requiredSkills.filter((s) => containsPhrase(cvText, s));
  const missingSkills = requiredSkills.filter((s) => !matchedSkills.includes(s));

  const skillsMatch = requiredSkills.length === 0 ? 0 : (matchedSkills.length / requiredSkills.length) * 100;

  const requiredYears = extractRequiredYears(jd);
  const years = candidateYears(resume);
  const experienceMatch = requiredYears === null ? 100 : Math.min(1, years / requiredYears) * 100;

  const educationRequirement = extractEducationRequirement(jd);
  const educationMatch = educationRequirement === null ? 100 : resume.education.length > 0 ? 100 : 40;

  // Weights are published in the UI so the score is transparent.
  const overall = Math.round(skillsMatch * 0.5 + experienceMatch * 0.35 + educationMatch * 0.15);

  const suggestedKeywords = requiredSkills.filter((s) => !matchedSkills.includes(s));

  const recommendedChanges: string[] = [];
  if (requiredSkills.length === 0) {
    recommendedChanges.push('The job description names few recognised skills. Paste the full requirements section for a more precise match.');
  }
  const skillsNotInSummary = matchedSkills.filter((s) => !resume.summary.toLowerCase().includes(s.toLowerCase()));
  if (skillsNotInSummary.length) {
    recommendedChanges.push(
      `Mention these matched skills in your summary, since you already have them: ${skillsNotInSummary.slice(0, 4).join(', ')}.`,
    );
  }
  if (requiredYears !== null && years < requiredYears) {
    recommendedChanges.push(
      `The role asks for ${requiredYears}+ years; your CV shows about ${years}. Emphasise relevant projects rather than adding years you cannot evidence.`,
    );
  }
  if (missingSkills.length) {
    recommendedChanges.push(
      `Skills to develop (not in your CV, do not claim unless you have evidence): ${missingSkills.slice(0, 5).join(', ')}.`,
    );
  }

  return {
    id: newId(),
    jobId: job.id,
    resumeId: resume.id,
    source: 'local-keywords',
    overall,
    skillsMatch: Math.round(skillsMatch),
    experienceMatch: Math.round(experienceMatch),
    educationMatch: Math.round(educationMatch),
    matchedSkills,
    missingSkills,
    requiredYears,
    candidateYears: years,
    educationRequirement,
    recommendedChanges,
    suggestedKeywords,
    createdAt: nowIso(),
  };
}
