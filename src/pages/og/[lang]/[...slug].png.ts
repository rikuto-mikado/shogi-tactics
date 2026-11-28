/** Build-time OGP images: /og/{lang}/site.png and /og/{lang}/{category}/{slug}.png */
import type { APIRoute, GetStaticPaths } from 'astro';
import { allEntries, entryTitle, metaLookup } from '../../../lib/entries.ts';
import { renderOg } from '../../../lib/og.ts';
import { type Lang, LOCALES, t } from '../../../i18n/utils.ts';
import type { EntryMeta } from '../../../content/schema.ts';

export const getStaticPaths: GetStaticPaths = async () => {
  const entries = await allEntries();
  const corpus = [
    ...entries.flatMap((m) => [m.names.ja, m.names.en, m.names.kana, m.names.romaji]),
    ...LOCALES.flatMap((l) => [
      t(l, 'site.name'),
      t(l, 'site.tagline'),
      t(l, 'site.subtitle'),
      t(l, 'category.strategy'),
      t(l, 'category.castle'),
      t(l, 'category.tesuji'),
      t(l, 'category.endgame'),
    ]),
  ].join('');
  return LOCALES.flatMap((lang) => [
    { params: { lang, slug: 'site' }, props: { lang, meta: undefined, corpus } },
    ...entries.map((meta) => ({ params: { lang, slug: meta.id }, props: { lang, meta, corpus } })),
  ]);
};

interface Props {
  lang: Lang;
  meta: EntryMeta | undefined;
  corpus: string;
}

export const GET: APIRoute<Props> = async ({ props }) => {
  const { lang, meta, corpus } = props;
  const png = await renderOg({
    lookup: await metaLookup(),
    lang,
    meta,
    corpus,
    siteName: t(lang, 'site.name'),
    title: meta ? entryTitle(meta, lang) : t(lang, 'site.name'),
    subtitle: meta
      ? `${lang === 'ja' ? meta.names.kana : meta.names.romaji} · ${t(lang, `category.${meta.category}`)}`
      : t(lang, 'site.subtitle'),
  });
  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
};
