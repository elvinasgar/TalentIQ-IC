/** Deep copy for JSON-compatible data. Works in older mobile browsers that lack structuredClone. */
export function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
