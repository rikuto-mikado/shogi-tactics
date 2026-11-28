/**
 * One entry card as an HTML fragment, `{ "html": "<li …>" }`, for the home page's
 * "Continue where you left off" section: the visited entries are only known on the
 * client, so it fetches up to three of these instead of shipping every card.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { h } from 'preact';
import { renderToString } from 'preact-render-to-string';
import { EntryCardView } from '../../../components/ui/EntryCardView.tsx';
import { cardThumb } from '../../../components/board/card-thumb.ts';
import { type EntryMeta, allEntries, metaLookup } from '../../../lib/entries.ts';
import { LOCALES, type Lang } from '../../../i18n/utils.ts';

export const getStaticPaths = (async () => {
  const entries = await allEntries();
  return LOCALES.flatMap((lang) => entries.map((meta) => ({ params: { lang, slug: meta.id }, props: { meta, lang } })));
}) satisfies GetStaticPaths;

interface Props {
  meta: EntryMeta;
  lang: Lang;
}

export const GET: APIRoute<Props> = async ({ props }) => {
  const thumb = cardThumb(props.meta, await metaLookup());
  const html = renderToString(h(EntryCardView, { meta: props.meta, lang: props.lang, thumb }));
  return new Response(JSON.stringify({ html }), { headers: { 'content-type': 'application/json' } });
};
