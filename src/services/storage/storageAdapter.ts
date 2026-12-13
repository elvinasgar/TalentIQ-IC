// Storage abstraction. Components never touch localStorage directly; they go
// through repositories, which sit on top of this interface. A future backend
// adapter (e.g. an HTTP client) implements the same contract.

export interface StorageAdapter {
  read<T>(key: string, fallback: T): T;
  write<T>(key: string, value: T): void;
  remove(key: string): void;
  /** Subscribe to changes made by any part of the app. Returns an unsubscribe function. */
  subscribe(listener: (key: string) => void): () => void;
}

const NAMESPACE = 'talentiq:v1:';
const CHANGE_EVENT = 'talentiq:storage-change';

export class LocalStorageAdapter implements StorageAdapter {
  private prefix: string;

  constructor(prefix: string = NAMESPACE) {
    this.prefix = prefix;
  }

  private fullKey(key: string) {
    return `${this.prefix}${key}`;
  }

  read<T>(key: string, fallback: T): T {
    if (typeof window === 'undefined') return fallback;
    try {
      const raw = window.localStorage.getItem(this.fullKey(key));
      if (raw === null) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      // Corrupted or unreadable data must never crash the app.
      return fallback;
    }
  }

  write<T>(key: string, value: T): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(this.fullKey(key), JSON.stringify(value));
      window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: key }));
    } catch (error) {
      // Quota exceeded or storage disabled (private mode). Surface it in the console;
      // the UI shows its own error state where it matters.
      console.warn('[TalentIQ] Could not persist data for key', key, error);
    }
  }

  remove(key: string): void {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(this.fullKey(key));
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: key }));
  }

  subscribe(listener: (key: string) => void): () => void {
    const handler = (event: Event) => listener((event as CustomEvent<string>).detail);
    window.addEventListener(CHANGE_EVENT, handler);
    return () => window.removeEventListener(CHANGE_EVENT, handler);
  }

  /** Remove every TalentIQ key (used by "delete my data" in Settings). */
  clearAll(): void {
    if (typeof window === 'undefined') return;
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(this.prefix)) keys.push(k);
    }
    keys.forEach((k) => window.localStorage.removeItem(k));
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: '*' }));
  }
}

export const storage: LocalStorageAdapter = new LocalStorageAdapter();

/** Shared key names so repositories and "delete data" stay in sync. */
export const STORAGE_KEYS = {
  profile: 'profile',
  preferences: 'preferences',
  resumes: 'resumes',
  resumeVersions: 'resume-versions',
  analyses: 'resume-analyses',
  jobs: 'job-descriptions',
  matches: 'job-matches',
  roadmaps: 'career-roadmaps',
  interviews: 'interview-sessions',
  portfolio: 'portfolio',
  applications: 'applications',
} as const;
