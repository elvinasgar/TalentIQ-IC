// INTERVIEW SIMULATOR ENGINE. Questions come from a fixed demo question bank
// (not AI-generated). Answer evaluation uses transparent heuristics: length,
// structure (STAR), specificity (numbers), relevance to the role and filler words.
// It does NOT judge truthfulness or real interview performance.

import type { InterviewAnswer, InterviewCategory } from '../../types/models';

export const CATEGORY_LABELS: Record<InterviewCategory, string> = {
  hr: 'HR Interview',
  technical: 'Technical Interview',
  behavioral: 'Behavioral Interview',
  'project-management': 'Project Management Interview',
  engineering: 'Engineering Interview',
  general: 'General Professional Interview',
  english: 'English Interview Practice',
};

export const QUESTION_BANK: Record<InterviewCategory, string[]> = {
  hr: [
    'Tell me about yourself and why you are interested in this role.',
    'What are your greatest strengths, and where do you still want to improve?',
    'Why do you want to leave your current position?',
    'Where do you see yourself in three years?',
    'What motivates you at work?',
  ],
  technical: [
    'Walk me through how you would approach a problem you have not seen before.',
    'Describe a technical decision you made and the trade-offs you considered.',
    'How do you verify that your work meets the required standards or specifications?',
    'Explain a technical concept you use often to someone without a technical background.',
  ],
  behavioral: [
    'Tell me about a time you had to deal with a difficult colleague or client.',
    'Describe a situation where you missed a deadline. What did you do?',
    'Give an example of a time you took initiative without being asked.',
    'Tell me about a mistake you made at work and what you changed afterwards.',
  ],
  'project-management': [
    'How do you handle scope changes that arrive mid-project?',
    'Describe how you build and maintain a project schedule.',
    'How do you manage risks, and how do you decide which ones to escalate?',
    'Tell me about a project that went over budget or behind schedule. What did you do?',
  ],
  engineering: [
    'Describe a design or calculation you were responsible for. How did you check it?',
    'How do you ensure your drawings are coordinated with other disciplines?',
    'Tell me about a site or production issue you resolved. What was the root cause?',
    'How do you keep up with changes in codes, standards or tools in your field?',
  ],
  general: [
    'What would your manager say are your strongest contributions?',
    'How do you prioritise when everything seems urgent?',
    'What do you know about our company, and why do you want to work here?',
    'Describe a time you had to learn something quickly.',
  ],
  english: [
    'Please introduce yourself in English for about one minute.',
    'Describe your current responsibilities in English as if you were speaking to a new colleague.',
    'Tell me about a recent project and explain its main challenge in English.',
    'What is one professional goal you have, and how do you plan to achieve it?',
  ],
};

const FILLERS = ['um', 'uh', 'like', 'you know', 'basically', 'actually', 'sort of', 'kind of'];
const STAR_MARKERS = {
  situation: /\b(situation|context|project|at the time|when i was|we were|background)\b/i,
  task: /\b(task|goal|responsible|needed to|had to|my role|objective)\b/i,
  action: /\b(i (decided|led|organised|organized|coordinated|built|reviewed|created|planned|implemented|prepared|contacted|introduced)|i)\b/i,
  result: /\b(result|outcome|as a result|reduced|increased|saved|improved|delivered|completed|%|\d)/i,
};

export function evaluateAnswer(question: string, answer: string, roleKeywords: string[] = []): Omit<InterviewAnswer, 'questionIndex' | 'question' | 'answer'> {
  const trimmed = answer.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const feedback: string[] = [];
  let score = 0;

  // Length: 60–180 words is a comfortable spoken answer.
  if (words === 0) {
    return { score: 0, feedback: ['No answer written yet.'], improvedAnswer: buildScaffold(question) };
  }
  if (words < 25) {
    score += 20;
    feedback.push(`Your answer is short (${words} words). Aim for 60–180 words with one concrete example.`);
  } else if (words <= 180) {
    score += 35;
  } else {
    score += 25;
    feedback.push(`Your answer is long (${words} words). Keep the main example and cut background details.`);
  }

  // Structure: count STAR markers (situation, task, action, result).
  const starHits = Object.values(STAR_MARKERS).filter((re) => re.test(trimmed)).length;
  score += Math.min(4, starHits) * 8;
  if (starHits < 3) {
    feedback.push('Use a clear structure: situation, your task, what you did, and the result.');
  }

  // Specificity: numbers, percentages, named tools.
  const hasNumbers = /\d/.test(trimmed);
  score += hasNumbers ? 12 : 0;
  if (!hasNumbers) feedback.push('Add a number or measurable result (time, cost, quantity or percentage) where you can.');

  // Relevance: at least one role keyword mentioned.
  const lower = trimmed.toLowerCase();
  const relevant = roleKeywords.some((k) => lower.includes(k.toLowerCase()));
  score += relevant ? 10 : 0;
  if (!relevant && roleKeywords.length) feedback.push('Connect your answer to the skills or outcomes this role requires.');

  // Filler words penalty.
  const fillerCount = FILLERS.reduce((n, f) => n + (lower.match(new RegExp(`\\b${f}\\b`, 'g'))?.length ?? 0), 0);
  if (fillerCount > 2) {
    score -= Math.min(10, fillerCount * 2);
    feedback.push(`Reduce filler words (${fillerCount} found). Pause instead of using "um" or "like".`);
  }

  if (feedback.length === 0) feedback.push('Solid answer: clear structure, concrete example and measurable outcome.');

  return {
    score: Math.max(0, Math.min(100, score)),
    feedback,
    improvedAnswer: buildScaffold(question),
  };
}

/**
 * Builds a STAR scaffold with placeholders. It deliberately does not invent
 * the candidate's experience; the user must fill in their own real example.
 */
export function buildScaffold(question: string): string {
  return [
    `Situation: [Briefly describe the project or context – where and when.]`,
    `Task: [What was your specific responsibility or goal?]`,
    `Action: [Describe the 2–3 concrete steps you personally took.]`,
    `Result: [State the outcome with a number where possible, e.g. time saved, cost avoided or quality improved.]`,
    `(Question: "${question}")`,
  ].join('\n');
}

export function summarise(answers: InterviewAnswer[]) {
  if (answers.length === 0) return { average: 0, strongest: null as string | null, weakest: null as string | null };
  const average = Math.round(answers.reduce((s, a) => s + a.score, 0) / answers.length);
  const sorted = [...answers].sort((a, b) => b.score - a.score);
  return { average, strongest: sorted[0].question, weakest: sorted[sorted.length - 1].question };
}
