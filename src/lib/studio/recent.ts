/**
 * Recently visited entries (local only, like progress): most recent first, no duplicates.
 * Every storage access is guarded; without storage the list is simply empty.
 */
export const RECENT_KEY = 'shogi-tactics:recent';
export const RECENT_MAX = 12;

export function parseRecent(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const v: unknown = JSON.parse(raw);
    if (!Array.isArray(v)) return [];
    const ids = v.filter((x): x is string => typeof x === 'string' && x !== '');
    return [...new Set(ids)].slice(0, RECENT_MAX);
  } catch {
    return [];
  }
}

/** The list after visiting `id`: moved (or added) to the front, capped at RECENT_MAX. */
export const withVisit = (list: readonly string[], id: string): string[] =>
  [id, ...list.filter((x) => x !== id)].slice(0, RECENT_MAX);

export function loadRecent(): string[] {
  try {
    return parseRecent(window.localStorage.getItem(RECENT_KEY));
  } catch {
    return [];
  }
}

export function recordVisit(id: string): void {
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(withVisit(loadRecent(), id)));
  } catch {
    /* storage unavailable */
  }
}
