/** Entry names for the header search and the saved panel (`src/lib/search-names.ts`), one list per language. */
import type { APIRoute, GetStaticPaths } from 'astro';
import { allEntries, entryUrl, fullTitle } from '../../lib/entries.ts';
import { type NameRow, nameKeys } from '../../lib/search-names.ts';
import { LOCALES, type Lang, t } from '../../i18n/utils.ts';

export const getStaticPaths = (() =>
  LOCALES.map((lang) => ({ params: { lang }, props: { lang } }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ lang: Lang }> = async ({ props: { lang } }) => {
  const entries = await allEntries();
  const byId = new Map(entries.map((e) => [e.id, e]));
  const rows: NameRow[] = entries.map((m) => {
    return {
      id: m.id,
      c: t(lang, `category.${m.category}`),
      t: fullTitle(m, lang, byId),
      u: entryUrl(lang, m.id),
      k: nameKeys(m.names),
      top: m.parent === undefined,
    };
  });
  return new Response(JSON.stringify(rows), { headers: { 'content-type': 'application/json' } });
};
