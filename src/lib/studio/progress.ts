/**
 * Local-only progress (CLAUDE.md §1.4 allows a local marker): solved drills and bookmarks.
 * Every storage access is guarded; failures just mean nothing persists.
 */
export const PROGRESS_KEY = 'shogi-tactics:progress';

export interface Progress {
  /** `${entryId}#${lineId}` → true */
  readonly drills: Readonly<Record<string, true>>;
  readonly bookmarks: readonly string[];
}

const EMPTY: Progress = { drills: {}, bookmarks: [] };
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

export function parseProgress(raw: string | null): Progress {
  if (!raw) return EMPTY;
  try {
    const v: unknown = JSON.parse(raw);
    if (!isRecord(v)) return EMPTY;
    const drills: Record<string, true> = {};
    if (isRecord(v['drills'])) for (const [k, x] of Object.entries(v['drills'])) if (x === true) drills[k] = true;
    const b = v['bookmarks'];
    const bookmarks = Array.isArray(b) ? b.filter((x): x is string => typeof x === 'string') : [];
    return { drills, bookmarks };
  } catch {
    return EMPTY;
  }
}

export function loadProgress(): Progress {
  try {
    return parseProgress(window.localStorage.getItem(PROGRESS_KEY));
  } catch {
    return EMPTY;
  }
}

export function saveProgress(p: Progress): void {
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
  } catch {
    /* storage unavailable */
  }
}

export const drillKey = (entryId: string, lineId: string): string => `${entryId}#${lineId}`;

export function withSolved(p: Progress, key: string): Progress {
  return p.drills[key] ? p : { ...p, drills: { ...p.drills, [key]: true } };
}

export function toggleBookmark(p: Progress, entryId: string): Progress {
  const has = p.bookmarks.includes(entryId);
  return { ...p, bookmarks: has ? p.bookmarks.filter((x) => x !== entryId) : [...p.bookmarks, entryId] };
}

export function solvedCount(p: Progress, entryId: string, lineIds: readonly string[]): number {
  return lineIds.filter((id) => p.drills[drillKey(entryId, id)]).length;
}
