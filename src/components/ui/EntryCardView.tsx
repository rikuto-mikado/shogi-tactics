/**
 * Entry list card (studio style): one tappable, landscape link — the full 9×9 mini board
 * on the left (3 parts) and the title, a two-line summary and a badge row on the right (7).
 * Rendered statically (category pages, the home page) and to an HTML string for the home page's "continue" section
 * (`/[lang]/cards/[...slug].json`), so both stay identical. Drill progress and the
 * bookmark mark are filled in on the client by `fillCards` (hidden without JS).
 */
import type { EntryMeta } from '../../content/schema.ts';
import { entryTitle, entryUrl } from '../../lib/entries.ts';
import { drillIdsOf } from '../../lib/studio/drill-ids.ts';
import { type Lang, t } from '../../i18n/utils.ts';
import { groupKey } from '../../i18n/group-key.ts';
import { CardThumb } from '../board/CardThumb.tsx';
import type { CardThumbData } from '../board/card-thumb.ts';

const DIFF = ['difficulty.1', 'difficulty.2', 'difficulty.3', 'difficulty.4', 'difficulty.5'] as const;

export interface EntryCardViewProps {
  readonly meta: EntryMeta;
  readonly lang: Lang;
  readonly thumb: CardThumbData | null;
  /** Server-side hidden (the home page's "start here" picks which cards to show). */
  readonly hidden?: boolean | undefined;
  /** Encoded name keys for the category-page filter (`src/lib/category-filter.ts`). */
  readonly searchKeys?: string | undefined;
}

export function EntryCardView({ meta, lang, thumb, hidden, searchKeys }: EntryCardViewProps) {
  const level = Math.min(5, Math.max(1, meta.difficulty));
  const summary =
    meta.summary?.[lang] ??
    (lang === 'ja' ? `${meta.names.kana} · ${meta.names.en}` : `${meta.names.ja} · ${meta.names.romaji}`);
  const drillIds = drillIdsOf(meta);
  const drillsTemplate = t(lang, 'studio.drillsProgress');
  return (
    <li className="entry-card" data-difficulty={meta.difficulty} data-keys={searchKeys} hidden={hidden}>
      <a
        href={entryUrl(lang, meta.id)}
        className="entry-card-link"
        data-entry-id={meta.id}
        data-drill-ids={drillIds.join(' ')}
        data-drills-template={drillsTemplate}
      >
        {thumb && (
          <div className="entry-card-thumb" aria-hidden="true">
            <CardThumb thumb={thumb} />
          </div>
        )}
        <div className={thumb ? 'entry-card-text' : 'entry-card-text col-span-2'}>
          <div className="flex items-start justify-between gap-2">
            <span className="entry-card-title">{entryTitle(meta, lang)}</span>
            <span data-bookmark-mark="" hidden>
              <svg
                className="entry-card-bookmark"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M6 4h12v17l-6-4-6 4z" />
              </svg>
            </span>
          </div>
          <span className="entry-card-summary">{summary}</span>
          <span className="entry-card-badges">
            <span className="pill-badge" title={`${t(lang, 'difficulty.label')}: ${level}/5`}>
              {'★'.repeat(level)} {t(lang, DIFF[level - 1] ?? 'difficulty.1')}
            </span>
            <span className="pill-badge tone-meta">{t(lang, groupKey(meta.category, meta.group))}</span>
            {meta.status === 'draft' && <span className="pill-badge tone-draft">DRAFT · {t(lang, 'entry.draft')}</span>}
            {meta.status === 'review' && (
              <span className="pill-badge tone-review">REVIEW · {t(lang, 'entry.review')}</span>
            )}
            {drillIds.length > 0 && (
              <span className="pill-badge" data-drills="" hidden>
                {drillsTemplate.replace('{solved}', '0').replace('{total}', String(drillIds.length))}
              </span>
            )}
          </span>
        </div>
      </a>
    </li>
  );
}
