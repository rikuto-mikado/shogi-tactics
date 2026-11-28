import { expect, test } from '@playwright/test';
import { loadCard } from './helpers.ts';

/** Visual regression for the studio board (CLAUDE.md §14). Baselines: pnpm test:e2e --update-snapshots */
for (const lang of ['ja', 'en'] as const) {
  for (const scheme of ['dark'] as const) {
    test(`board ${lang} ${scheme}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(`/${lang}/endgame/atamakin`);
      await page.evaluate(() => document.fonts.ready);
      await loadCard(page, 0);
      await page.locator('body').click({ position: { x: 1, y: 1 } }); // no focus ring in the shot
      await expect(page.locator('.studio-dock-inner')).toHaveScreenshot(`board-${lang}-${scheme}.png`);
    });
  }
}

test('board with influence overlay, flipped', async ({ page }) => {
  await page.goto('/ja/endgame/atamakin');
  await page.evaluate(() => document.fonts.ready);
  await loadCard(page, 1);
  await page.getByRole('tab', { name: /指し手/ }).click();
  await page.getByRole('button', { name: '駒の利き' }).click();
  await page.getByRole('button', { name: '盤を反転（F）' }).click();
  await expect(page.locator('.studio-dock svg.shogi-board')).toHaveScreenshot('board-influence-flipped.png');
});

/*
 * Piece rendering baselines (CLAUDE.md §12.1 item 6): Sente view and Gote view, promoted
 * pieces and pieces in hand (both stands), in dark (the only theme). The Mino card has a dragon
 * and a tokin on the board, pieces in Sente's hand and "all remaining" for Gote.
 */
for (const scheme of ['dark'] as const) {
  for (const view of ['sente', 'gote'] as const) {
    test(`pieces ${view} view ${scheme}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/ja/castle/mino-gakoi');
      await loadCard(page, 3);
      // This card opens in Gote view (view: gote); flip until the file labels match `view`.
      const leftFile = page.locator('.studio-dock svg.shogi-board .coords text').first();
      const want = view === 'sente' ? '９' : '１';
      if ((await leftFile.textContent()) !== want) {
        await page.locator('.studio-board-focus').focus();
        await page.keyboard.press('f');
      }
      await expect(leftFile).toHaveText(want);
      await page.locator('body').click({ position: { x: 1, y: 1 } });
      await expect(page.locator('.studio-dock-inner')).toHaveScreenshot(`pieces-${view}-${scheme}.png`);
    });
  }
  // Thumbnails: the full 9×9 with real kanji pieces (§9.1), board left : text right = 3 : 7,
  // for a castle, a tesuji and a strategy card.
  for (const dpr of [1, 2] as const) {
    test(`thumbnails ${scheme} ${dpr}x`, async ({ browser }, info) => {
      const ctx = await browser.newContext({
        viewport: info.project.use.viewport ?? null,
        hasTouch: info.project.use.hasTouch ?? false,
        deviceScaleFactor: dpr,
        baseURL: 'http://localhost:4329',
      });
      const page = await ctx.newPage();
      for (const [path, nth] of [
        ['/ja/castle', 0],
        ['/ja/tesuji', 0],
        ['/ja/strategy', 0],
      ] as const) {
        await page.goto(path);
        const card = page.locator('.entry-card').nth(nth);
        await expect(card.locator('.thumb-board')).toBeVisible();
        const name = path.split('/')[2] ?? '';
        await expect(card).toHaveScreenshot(`thumb-${name}-${scheme}-${dpr}x.png`, { scale: 'device' });
      }
      await ctx.close();
    });
  }
}

test('studio page layout', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/strategy/shikenbisha/tai-migi-shikenbisha');
  await page.evaluate(() => document.fonts.ready);
  await loadCard(page, 1);
  await page.locator('.studio-board-focus').focus();
  for (let i = 0; i < 13; i++) await page.keyboard.press('ArrowRight');
  await page.locator('body').click({ position: { x: 1, y: 1 } });
  await expect(page).toHaveScreenshot('studio-layout.png');
});
