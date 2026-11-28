/**
 * Client side of the home page: fills in local progress (saved count, per-category solved drills),
 * picks the "Start here" cards and reveals "Continue where you left off". Everything is
 * optional: without storage or JS the static page stays as rendered (0 saved, 0 solved, the first
 * three beginner entries, no "continue" section).
 */
import { renderCards } from '../../lib/studio/card-fetch.ts';
import { type StartCandidate, pickStart } from '../../lib/home.ts';
import { loadProgress } from '../../lib/studio/progress.ts';
import { loadRecent } from '../../lib/studio/recent.ts';

interface HomeData {
  readonly cards: string;
  readonly entries: Record<string, string[]>;
  readonly start: StartCandidate[];
  readonly pillars: Record<string, string[]>;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const isStrings = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');
const isStringsMap = (v: unknown): v is Record<string, string[]> => isRecord(v) && Object.values(v).every(isStrings);
const isCandidate = (v: unknown): v is StartCandidate =>
  isRecord(v) && typeof v['id'] === 'string' && typeof v['category'] === 'string' && isStrings(v['drills']);

function readData(): HomeData | null {
  try {
    const v: unknown = JSON.parse(document.getElementById('home-data')?.textContent ?? 'null');
    if (!isRecord(v) || typeof v['cards'] !== 'string') return null;
    const { entries, start, pillars } = v;
    if (!isStringsMap(entries) || !isStringsMap(pillars) || !Array.isArray(start) || !start.every(isCandidate))
      return null;
    return { cards: v['cards'], entries, start, pillars };
  } catch {
    return null;
  }
}

const RECENT_SHOWN = 3;

export function initHome(): void {
  const data = readData();
  if (!data) return;
  const progress = loadProgress();
  const solved = (k: string): boolean => progress.drills[k] === true;

  // Stats and pillar counts.
  const stat = document.querySelector('[data-stat-saved]');
  if (stat) stat.textContent = String(progress.bookmarks.filter((id) => id in data.entries).length);
  document.querySelectorAll<HTMLElement>('[data-pillar]').forEach((el) => {
    const keys = data.pillars[el.dataset['pillar'] ?? ''] ?? [];
    el.textContent = (el.dataset['template'] ?? '').replace('{solved}', String(keys.filter(solved).length));
  });

  // Start here: the first three beginner entries that are not finished yet.
  const picks = new Set(pickStart(data.start, solved).map((c) => c.id));
  const startList = document.querySelector('[data-start-list]');
  if (startList) {
    if (picks.size === 0) startList.closest('section')?.setAttribute('hidden', '');
    startList.querySelectorAll<HTMLElement>('.entry-card').forEach((li) => {
      const id = li.querySelector<HTMLElement>('[data-entry-id]')?.dataset['entryId'] ?? '';
      li.hidden = !picks.has(id);
    });
  }

  // Continue where you left off: recently visited entries that still exist.
  const recent = loadRecent()
    .filter((id) => id in data.entries)
    .slice(0, RECENT_SHOWN);
  const section = document.querySelector<HTMLElement>('[data-continue]');
  const list = section?.querySelector('[data-continue-list]');
  if (section && list && recent.length > 0) {
    void renderCards(list, data.cards, recent, progress).then((n) => {
      section.hidden = n === 0;
    });
  }
}
