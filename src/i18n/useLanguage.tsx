import { useCallback, useEffect } from 'react';
import { useStored } from '../hooks/useStored';
import { repositories } from '../services/repositories';

export type Lang = 'en' | 'az';

/**
 * Interface language, saved in Preferences so it survives reloads.
 * Only English and Azerbaijani are offered for now; other saved values fall back to English.
 */
export function useLanguage(): [Lang, (next: Lang) => void] {
  const prefs = useStored(() => repositories.preferences.get());
  const lang: Lang = prefs.language === 'az' ? 'az' : 'en';

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback(
    (next: Lang) => {
      const current = repositories.preferences.get();
      repositories.preferences.set({ ...current, language: next });
    },
    [],
  );

  return [lang, setLang];
}

/** Picks the copy for the current language. Both objects must have the same keys (enforced by the type). */
export function useCopy<T>(copy: { en: T; az: T }): T {
  const [lang] = useLanguage();
  return copy[lang];
}

/** Small switch shown in the header. */
export function LanguageSwitch({ className = '' }: { className?: string }) {
  const [lang, setLang] = useLanguage();
  return (
    <div role="group" aria-label="Language / Dil" className={`inline-flex overflow-hidden rounded-lg text-xs font-semibold ring-1 ring-inset ring-slate-300 ${className}`}>
      {(['en', 'az'] as Lang[]).map((code) => (
        <button
          key={code}
          type="button"
          aria-pressed={lang === code}
          onClick={() => setLang(code)}
          className={`h-8 px-3 uppercase transition-colors ${lang === code ? 'bg-navy-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
        >
          {code}
        </button>
      ))}
    </div>
  );
}
