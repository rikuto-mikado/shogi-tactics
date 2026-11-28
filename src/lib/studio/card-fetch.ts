/**
 * Client side: entry cards for ids only known in the browser (saved, recently studied).
 * Each card is a prerendered fragment, `/{lang}/cards/<id>.json` → `{ html }`.
 */
import { fillCards } from './cards.ts';
import type { Progress } from './progress.ts';

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

async function fetchCard(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const v: unknown = await res.json();
    return isRecord(v) && typeof v['html'] === 'string' ? v['html'] : null;
  } catch {
    return null;
  }
}

/** Renders the cards for `ids` (in order, unknown ids skipped) into `list`; returns how many. */
export async function renderCards(
  list: Element,
  base: string,
  ids: readonly string[],
  progress: Progress,
): Promise<number> {
  const htmls = await Promise.all(ids.map((id) => fetchCard(`${base}${id}.json`)));
  const tpl = document.createElement('template');
  tpl.innerHTML = htmls.filter((h): h is string => h !== null).join('');
  const n = tpl.content.childElementCount;
  fillCards(tpl.content, progress);
  list.replaceChildren(tpl.content);
  return n;
}
