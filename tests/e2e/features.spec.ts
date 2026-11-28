import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { studioReady } from './helpers.ts';

const ENTRY = '/endgame/atamakin';

/** The board tools live in the Moves tab; returns the tab panel. */
async function movesTab(page: import('@playwright/test').Page) {
  await studioReady(page);
  await page.getByRole('tab', { name: /^(Moves|指し手)/ }).click();
  return page.locator('#panel-moves');
}

test('Copy SFEN copies the displayed position', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(`/en${ENTRY}`);
  const panel = await movesTab(page);
  await panel.getByRole('button', { name: 'Copy SFEN' }).click();
  await expect(panel.locator('.board-status')).toHaveText('Copied');
  const text = await page.evaluate(() => navigator.clipboard.readText());
  // After ▲５二金 with "all remaining pieces" materialised in Gote's hand.
  expect(text).toBe('4k4/4G4/4P4/9/9/9/9/9/9 w 2r2b3g4s4n4l17p 2');
});

test('influence overlay toggles with a legend', async ({ page }) => {
  await page.goto(`/ja${ENTRY}`);
  const panel = await movesTab(page);
  const btn = panel.getByRole('button', { name: '駒の利き' });
  await btn.click();
  await expect(btn).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.studio-dock svg .influence')).toHaveCount(1);
  await expect(panel.locator('.board-caption')).toContainText('先手');
  await btn.click();
  await expect(page.locator('.studio-dock svg .influence')).toHaveCount(0);
});

test('image export downloads standalone SVG and PNG', async ({ page }) => {
  await page.goto(`/en${ENTRY}`);
  const panel = await movesTab(page);
  const [svgDl] = await Promise.all([
    page.waitForEvent('download'),
    panel.getByRole('button', { name: 'Save image (SVG)' }).click(),
  ]);
  expect(svgDl.suggestedFilename()).toBe('atamakin-basic-1.svg');
  const svgPath = await svgDl.path();
  const svg = readFileSync(svgPath, 'utf8');
  expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
  expect(svg).toMatch(/<path id="stg-K" d="M/); // piece glyph paths travel with the file (no font needed)
  expect(svg).toContain('all remaining'); // Gote's hand is part of the image
  const [pngDl] = await Promise.all([
    page.waitForEvent('download'),
    panel.getByRole('button', { name: 'Save image (PNG)' }).click(),
  ]);
  expect(pngDl.suggestedFilename()).toBe('atamakin-basic-1.png');
  const png = readFileSync(await pngDl.path());
  expect(png.subarray(1, 4).toString()).toBe('PNG');
});

test('search finds entries by kana, romaji and English name', async ({ page }) => {
  for (const [lang, query] of [
    ['ja', 'あたまきん'],
    ['ja', 'Atamakin'],
    ['en', 'Head Gold'],
    ['en', 'atamakin'],
  ] as const) {
    await page.goto(`/${lang}/search`);
    await page.locator('.pagefind-ui__search-input').fill(query);
    await expect(page.locator(`.pagefind-ui__result-link[href*="/${lang}${ENTRY}"]`).first()).toBeVisible();
  }
});

test('OGP image is declared and served', async ({ page, request }) => {
  await page.goto(`/ja${ENTRY}`);
  const og = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(og).toMatch(/\/og\/ja\/endgame\/atamakin\.png$/);
  const res = await request.get(new URL(og ?? '').pathname);
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('image/png');
});

test('glossary term shows its definition on focus', async ({ page }) => {
  await page.goto(`/en${ENTRY}`);
  const term = page.locator('.term').filter({ has: page.locator('.term-tip strong', { hasText: 'Checkmate — 詰み' }) });
  await term.first().focus();
  await expect(term.first().locator('.term-tip')).toBeVisible();
  await expect(term.first().locator('.term-tip')).toContainText('A check that no move can answer');
});

test('pieces are drawn from the glyph sprite, not a font', async ({ page }) => {
  await page.goto(`/ja${ENTRY}`);
  const r = await page.evaluate(() => {
    const use = document.querySelector('.studio-dock svg.shogi-board use.piece-glyph');
    const ref = use?.getAttribute('href') ?? '';
    return {
      ref,
      defined: ref !== '' && document.querySelector(`svg.glyph-sprite ${ref}`) !== null,
      sprites: document.querySelectorAll('svg.glyph-sprite').length,
      texts: document.querySelectorAll('.studio-dock svg.shogi-board .piece text').length,
    };
  });
  expect(r.ref).toMatch(/^#stg-/);
  expect(r.defined).toBe(true);
  expect(r.sprites).toBe(1);
  expect(r.texts).toBe(0);
});
