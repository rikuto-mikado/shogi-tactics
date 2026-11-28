/**
 * Client side: fill the progress badge and bookmark mark of entry cards
 * (`EntryCardView`) from local progress. Safe to call again on cards added later.
 */
import { type Progress, drillKey } from './progress.ts';

export function fillCards(root: ParentNode, progress: Progress): void {
  root.querySelectorAll<HTMLElement>('[data-entry-id]').forEach((card) => {
    const id = card.dataset['entryId'] ?? '';
    const ids = (card.dataset['drillIds'] ?? '').split(' ').filter(Boolean);
    const badge = card.querySelector<HTMLElement>('[data-drills]');
    if (badge && ids.length > 0) {
      const solved = ids.filter((x) => progress.drills[drillKey(id, x)]).length;
      badge.textContent = (card.dataset['drillsTemplate'] ?? '')
        .replace('{solved}', String(solved))
        .replace('{total}', String(ids.length));
      badge.classList.toggle('tone-study', solved === ids.length);
      badge.hidden = false;
    }
    const mark = card.querySelector('[data-bookmark-mark]');
    if (mark && progress.bookmarks.includes(id)) mark.removeAttribute('hidden');
  });
}
