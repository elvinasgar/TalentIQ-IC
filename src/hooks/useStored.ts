import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { storage } from '../services/storage/storageAdapter';

/**
 * Subscribes a component to a repository read. Re-renders whenever any
 * TalentIQ storage key changes, so every screen stays in sync without prop drilling.
 */
export function useStored<T>(read: () => T): T {
  const subscribe = useCallback((notify: () => void) => storage.subscribe(() => notify()), []);
  // getSnapshot must return a stable reference when nothing changed, so we
  // serialise to a string key for comparison.
  const snapshot = useSyncExternalStore(subscribe, () => JSON.stringify(read()), () => JSON.stringify(read()));
  return JSON.parse(snapshot) as T;
}

/** Simple toast message hook with auto-dismiss. */
export function useTransientMessage(duration = 2800) {
  const [message, setMessage] = useState<string | null>(null);
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(null), duration);
    return () => clearTimeout(t);
  }, [message, duration]);
  return [message, setMessage] as const;
}
