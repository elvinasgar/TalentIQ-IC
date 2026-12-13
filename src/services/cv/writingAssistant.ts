// RULE-BASED WRITING TIPS for achievement bullets. This is NOT AI and does not
// invent results. It only points out weak patterns and offers a neutral starter
// with a placeholder the user must complete with their real outcome.

import { STRONG_VERBS, WEAK_PHRASES } from '../../data/taxonomy';

export interface BulletTip {
  tip: string;
  starter?: string;
}

export function suggestBulletRewrite(text: string): BulletTip | null {
  const trimmed = text.trim();
  if (!trimmed) return null;

  const weak = WEAK_PHRASES.find(({ phrase }) => phrase.test(trimmed));
  if (weak) {
    return { tip: weak.suggestion };
  }

  const firstWord = trimmed.split(/\s+/)[0].toLowerCase().replace(/[^a-z]/g, '');
  if (!STRONG_VERBS.includes(firstWord)) {
    return {
      tip: 'Start with a strong action verb (e.g. Coordinated, Reviewed, Delivered) and add the result.',
      starter: `Coordinated ${trimmed.charAt(0).toLowerCase() + trimmed.slice(1)} [add the outcome, e.g. "reducing rework by 15%"]`,
    };
  }

  if (!/\d|%/.test(trimmed)) {
    return {
      tip: 'Add a measurable result (number, %, time, cost or scope) if it is true for you.',
    };
  }

  return null;
}
