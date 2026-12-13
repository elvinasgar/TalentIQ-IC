import { storage } from '../storage/storageAdapter';

/**
 * Repository contracts. Every data access in the app goes through an object
 * that implements one of these. The LocalStorage implementations below can be
 * swapped for API-backed ones later without touching UI components.
 */
export interface Collection<T extends { id: string }> {
  list(): T[];
  get(id: string): T | undefined;
  upsert(item: T): T;
  remove(id: string): void;
  replaceAll(items: T[]): void;
}

export interface Singleton<T> {
  get(): T;
  set(value: T): T;
}

export function createCollection<T extends { id: string }>(key: string): Collection<T> {
  const read = () => storage.read<T[]>(key, []);
  return {
    list: () => read(),
    get: (id) => read().find((item) => item.id === id),
    upsert: (item) => {
      const items = read();
      const index = items.findIndex((i) => i.id === item.id);
      if (index >= 0) items[index] = item;
      else items.unshift(item);
      storage.write(key, items);
      return item;
    },
    remove: (id) => storage.write(key, read().filter((i) => i.id !== id)),
    replaceAll: (items) => storage.write(key, items),
  };
}

export function createSingleton<T>(key: string, fallback: () => T): Singleton<T> {
  return {
    get: () => storage.read<T>(key, fallback()),
    set: (value) => {
      storage.write(key, value);
      return value;
    },
  };
}
