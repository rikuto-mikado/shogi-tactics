import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { loadCard, studioReady } from './helpers.ts';

const ENTRY = '/endgame/atamakin';

test('language picker never redirects and highlights a language', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('link', { name: /日本語/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /English/ })).toBeVisible();
});

test('language switch lands on the same page', async ({ page }) => {
  await page.goto(`/ja${ENTRY}`);
  await page.getByRole('link', { name: '英語版を表示' }).click();
  await expect(page).toHaveURL(new RegExp(`/en${ENTRY}$`));
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Head Gold');
});

test('hreflang alternates are present', async ({ page }) => {
  await page.goto(`/en${ENTRY}`);
  await expect(page.locator('link[hreflang="ja"]')).toHaveAttribute('href', new RegExp(`/ja${ENTRY}$`));
  await expect(page.locator('link[hreflang="x-default"]')).toHaveCount(1);
});

test('keyboard steps through the loaded line only while the studio has focus', async ({ page }) => {
  await page.goto(`/en${ENTRY}`);
  await loadCard(page, 2); // "unsupported": 2 moves
  const heading = page.locator('.commentary-move');
  await expect(heading).toHaveText('Conditions');
  await page.locator('body').click({ position: { x: 1, y: 1 } }); // focus outside the studio
  await page.keyboard.press('ArrowRight');
  await expect(heading).toHaveText('Conditions');
  await page.locator('.studio-board-focus').focus();
  await page.keyboard.press('ArrowRight');
  await expect(heading).toHaveText('1. G*5b');
  await page.keyboard.press('ArrowDown');
  await expect(heading).toHaveText('2. Kx5b');
  await page.locator('#panel-moves').evaluate((el) => el.removeAttribute('hidden'));
  await expect(page.locator('.studio-moves [aria-current="step"]')).toContainText('Kx5b');
  await page.keyboard.press('ArrowUp');
  await expect(heading).toHaveText('Conditions');
  await page.keyboard.press('f');
  await expect(page.getByRole('button', { name: 'Flip board (f)' })).toHaveAttribute('aria-pressed', 'true');
});

test('<Ply> notes follow the current move in the article and the commentary', async ({ page }) => {
  await page.goto(`/ja${ENTRY}`);
  await loadCard(page, 2);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  const fig = page.locator('[data-card="2"]');
  await expect(fig.locator('.ply-note[data-ply="2"]')).toHaveAttribute('aria-current', 'step');
  await expect(page.locator('.commentary-body')).toContainText('玉が金を取って');
});

test('the commentary card keeps a fixed height while stepping', async ({ page }) => {
  await page.goto(`/en${ENTRY}`);
  await loadCard(page, 1); // "basic" with a note on move 1
  const card = page.getByTestId('commentary');
  const h0 = (await card.boundingBox())?.height;
  await page.keyboard.press('ArrowRight');
  await expect(card).toContainText('Drop the gold');
  expect((await card.boundingBox())?.height).toBe(h0);
});

test('no horizontal scroll at 375px and the docked board stays on screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto(`/en${ENTRY}`);
  await studioReady(page);
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(sw).toBeLessThanOrEqual(375);
  await page.mouse.wheel(0, 2500);
  await page.waitForTimeout(200);
  const box = await page.locator('.studio-dock svg.shogi-board').boundingBox();
  expect(box).not.toBeNull();
  if (box) {
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(375);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(740);
  }
});

for (const scheme of ['dark'] as const) {
  // Dark is the only theme (light mode removed 2026-11-28).
  for (const path of ['/', '/ja', '/en', `/ja${ENTRY}`, `/en${ENTRY}`, '/ja/endgame', '/en/tesuji']) {
    test(`axe: ${path} (${scheme})`, async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} — ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
    });
  }
}
