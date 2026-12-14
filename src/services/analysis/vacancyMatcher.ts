// RULE-BASED CV vs VACANCY COMPARISON. Works for any profession. Not an AI model and not a hiring decision.
// How it works:
//  1. Key terms are taken from the vacancy text (frequent meaningful words and word pairs).
//  2. A term counts as found when it appears in the CV text. Word endings are tolerated
//     so that e.g. "layihə" also matches "layihəsi" (common in Azerbaijani and Turkish).
//  3. Known skills from the shared taxonomy are compared separately.
//  4. Years of experience are compared when the vacancy states a number of years.
// Nothing is added to the CV. Terms that are missing are listed as gaps to verify, never as claims.

import { SKILL_TAXONOMY } from '../../data/taxonomy';

export interface VacancyComparison {
  overall: number;
  keywordScore: number;
  skillsScore: number | null;
  experienceScore: number | null;
  matchedKeywords: string[];
  missingKeywords: string[];
  matchedSkills: string[];
  missingSkills: string[];
  requiredYears: number | null;
  cvYears: number | null;
  educationRequired: boolean;
  educationFound: boolean;
  suggestions: string[];
  cvWordCount: number;
  vacancyTermCount: number;
}

// Common words in English, Azerbaijani and Turkish, plus generic job-advert wording that says nothing about the profession.
const STOPWORDS = new Set<string>([
  // English
  'the', 'and', 'for', 'with', 'you', 'your', 'our', 'are', 'will', 'must', 'should', 'can', 'may', 'has', 'have', 'had',
  'this', 'that', 'these', 'those', 'from', 'into', 'about', 'over', 'under', 'between', 'within', 'across', 'their', 'they',
  'them', 'who', 'what', 'when', 'where', 'which', 'while', 'such', 'also', 'any', 'all', 'more', 'most', 'other', 'some',
  'not', 'but', 'use', 'using', 'used', 'new', 'per', 'etc', 'each', 'both', 'like', 'well', 'able', 'ability', 'strong',
  'good', 'excellent', 'great', 'best', 'plus', 'role', 'job', 'jobs', 'work', 'works', 'working', 'team', 'teams', 'company',
  'candidate', 'candidates', 'experience', 'experienced', 'years', 'year', 'skills', 'skill', 'knowledge', 'requirements',
  'requirement', 'required', 'requires', 'responsibilities', 'responsibility', 'responsible', 'preferred', 'looking',
  'needed', 'need', 'against', 'join', 'part', 'full', 'time', 'based', 'including', 'include', 'includes', 'across', 'help', 'make',
  'provide', 'ensure', 'support', 'manage', 'etc', 'min', 'least', 'minimum', 'bachelor', 'degree', 'master', 'english',
  // Azerbaijani
  'və', 'ilə', 'üçün', 'bir', 'bu', 'də', 'da', 'ki', 'olan', 'olar', 'edir', 'etmək', 'üzrə', 'həm', 'amma', 'ən', 'çox',
  'olmaq', 'şirkət', 'namizəd', 'iş', 'təcrübə', 'bacarıq', 'bilik', 'vəzifə', 'tələb', 'tələblər', 'məsuliyyət',
  'məsuliyyətlər', 'imkan', 'həmçinin', 'yaxşı', 'güclü', 'olması', 'lazımdır', 'aparmaq', 'təmin', 'müəyyən', 'digər',
  'hər', 'üzərində', 'qədər', 'olduqda', 'şəxs', 'komanda', 'işçi', 'ilin', 'illik',
  // Turkish
  'için', 'ile', 've', 'bir', 'bu', 'olan', 'olarak', 'deneyim', 'yıl', 'çalışma', 'şirket', 'aday', 'iyi', 'güçlü',
  'tecrübe', 'bilgi', 'beceri', 'görev', 'sorumluluk', 'gerekli', 'olmak', 'üzere', 'sahip',
]);

const NORMALISE_FROM: [RegExp, string][] = [[/İ/g, 'i'], [/I/g, 'i']];

export function normaliseText(text: string): string {
  let out = text;
  NORMALISE_FROM.forEach(([from, to]) => {
    out = out.replace(from, to);
  });
  return out.toLowerCase().normalize('NFC');
}

export function tokenize(text: string): string[] {
  const matches = normaliseText(text).match(/[\p{L}\p{N}][\p{L}\p{N}+#]*/gu) ?? [];
  return matches.filter((t) => t.length >= 2);
}

function isMeaningful(token: string): boolean {
  return token.length >= 3 && !STOPWORDS.has(token) && !/^\d+$/.test(token);
}

/** A CV token matches a vacancy term when equal, or when a long term is the stem of the CV word. */
function tokenMatches(cvToken: string, term: string): boolean {
  if (cvToken === term) return true;
  return term.length >= 5 && cvToken.startsWith(term);
}

interface Term {
  label: string;
  parts: string[];
  weight: number;
}

/** Key terms from the vacancy: frequent meaningful single words plus repeated word pairs. */
export function extractVacancyTerms(vacancyText: string): Term[] {
  const tokens = tokenize(vacancyText);
  const counts = new Map<string, number>();
  const firstSeen = new Map<string, number>();

  tokens.forEach((t, index) => {
    if (!isMeaningful(t)) return;
    counts.set(t, (counts.get(t) ?? 0) + 1);
    if (!firstSeen.has(t)) firstSeen.set(t, index);
  });

  const unigrams: Term[] = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || (firstSeen.get(a[0]) ?? 0) - (firstSeen.get(b[0]) ?? 0))
    .slice(0, 30)
    .map(([word, count]) => ({ label: word, parts: [word], weight: Math.min(count, 5) }));

  const pairCounts = new Map<string, number>();
  for (let i = 0; i < tokens.length - 1; i++) {
    const a = tokens[i];
    const b = tokens[i + 1];
    if (!isMeaningful(a) || !isMeaningful(b)) continue;
    const key = `${a} ${b}`;
    pairCounts.set(key, (pairCounts.get(key) ?? 0) + 1);
  }
  const bigrams: Term[] = [...pairCounts.entries()]
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([pair, count]) => ({ label: pair, parts: pair.split(' '), weight: Math.min(count * 2, 8) }));

  return [...unigrams, ...bigrams];
}

function termFound(term: Term, cvTokens: string[]): boolean {
  if (term.parts.length === 1) {
    return cvTokens.some((t) => tokenMatches(t, term.parts[0]));
  }
  const [a, b] = term.parts;
  for (let i = 0; i < cvTokens.length - 1; i++) {
    if (tokenMatches(cvTokens[i], a) && tokenMatches(cvTokens[i + 1], b)) return true;
  }
  return false;
}

const YEARS_PATTERN = /(\d{1,2})\s*\+?\s*(?:years?|yrs?|il|illik|yıl|yil|лет|год)/gi;

export function findRequiredYears(text: string): number | null {
  const values = [...normaliseText(text).matchAll(YEARS_PATTERN)].map((m) => Number(m[1]));
  return values.length ? Math.max(...values) : null;
}

const EDUCATION_REQUIRED = /\b(bachelor'?s?|master'?s?|degree|diploma|phd|doctorate|bakalavr|magistr|lisans|ali təhsil|diplom|universitet)\b/i;
const EDUCATION_FOUND = /\b(bachelor|master|degree|diploma|phd|doctorate|bakalavr|magistr|lisans|ali təhsil|diplom|universitet|university|bsc|msc|mba)\b/i;

export function compareCvWithVacancy(cvText: string, vacancyText: string): VacancyComparison {
  const cvNorm = normaliseText(cvText);
  const vacNorm = normaliseText(vacancyText);
  const cvTokens = tokenize(cvText);

  // Keywords
  const terms = extractVacancyTerms(vacancyText);
  const totalWeight = terms.reduce((sum, t) => sum + t.weight, 0);
  const matchedTerms = terms.filter((t) => termFound(t, cvTokens));
  const matchedWeight = matchedTerms.reduce((sum, t) => sum + t.weight, 0);
  const keywordScore = totalWeight === 0 ? 0 : Math.round((matchedWeight / totalWeight) * 100);
  const matchedKeywords = [...new Set(matchedTerms.map((t) => t.label))];
  const missingKeywords = [...new Set(terms.filter((t) => !matchedTerms.includes(t)).map((t) => t.label))];

  // Skills from the shared taxonomy
  const requiredSkills = SKILL_TAXONOMY.filter((s) => containsPhrase(vacNorm, s));
  const matchedSkills = requiredSkills.filter((s) => containsPhrase(cvNorm, s));
  const missingSkills = requiredSkills.filter((s) => !matchedSkills.includes(s));
  const skillsScore = requiredSkills.length === 0 ? null : Math.round((matchedSkills.length / requiredSkills.length) * 100);

  // Experience
  const requiredYears = findRequiredYears(vacancyText);
  const cvYears = findRequiredYears(cvText);
  const experienceScore =
    requiredYears === null ? null : cvYears === null ? 0 : Math.round(Math.min(1, cvYears / requiredYears) * 100);

  // Education
  const educationRequired = EDUCATION_REQUIRED.test(vacNorm);
  const educationFound = EDUCATION_FOUND.test(cvNorm);

  // Overall: weighted average of the parts that could be measured in both texts.
  const parts: { score: number; weight: number }[] = [{ score: keywordScore, weight: 0.6 }];
  if (skillsScore !== null) parts.push({ score: skillsScore, weight: 0.25 });
  if (experienceScore !== null) parts.push({ score: experienceScore, weight: 0.15 });
  const weightSum = parts.reduce((s, p) => s + p.weight, 0);
  const overall = Math.round(parts.reduce((s, p) => s + p.score * p.weight, 0) / weightSum);

  const suggestions: string[] = [];
  const cvWordCount = cvTokens.length;
  if (cvWordCount < 60) {
    suggestions.push('Your CV text is very short. The comparison is not reliable until the CV has more detail about what you did.');
  }
  if (missingKeywords.length) {
    suggestions.push(`Vacancy terms not found in your CV: ${missingKeywords.slice(0, 8).join(', ')}. Add them only where you have real experience.`);
  }
  if (missingSkills.length) {
    suggestions.push(`Skills to develop (do not claim without evidence): ${missingSkills.slice(0, 5).join(', ')}.`);
  }
  if (requiredYears !== null && (cvYears ?? 0) < requiredYears) {
    suggestions.push(
      cvYears === null
        ? `The vacancy asks for ${requiredYears}+ years, but no years of experience were found in your CV text. Add dates to each role.`
        : `The vacancy asks for ${requiredYears}+ years; your CV shows about ${cvYears}. Highlight relevant projects instead of inventing years.`,
    );
  }
  if (educationRequired && !educationFound) {
    suggestions.push('The vacancy mentions a degree or diploma that is not visible in your CV. Add your education if you have it.');
  }
  if (keywordScore >= 70) {
    suggestions.push('Your CV uses most of the key terms from this vacancy. Check that each one is backed by a concrete example.');
  }
  suggestions.push('This is keyword overlap for self-review. It is not a hiring decision, and an employer may weigh things differently.');

  return {
    overall,
    keywordScore,
    skillsScore,
    experienceScore,
    matchedKeywords,
    missingKeywords,
    matchedSkills,
    missingSkills,
    requiredYears,
    cvYears,
    educationRequired,
    educationFound,
    suggestions,
    cvWordCount,
    vacancyTermCount: terms.length,
  };
}

function containsPhrase(text: string, phrase: string): boolean {
  const escaped = phrase.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(text);
}
