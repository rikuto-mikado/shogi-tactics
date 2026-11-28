/** Studio behaviour: drill mode, saved entries, auto-play, swipe (decided 2026-11-28). */
import { expect, test } from '@playwright/test';
import { loadCard, squareCenter, studioReady } from './helpers.ts';

const ENTRY = '/en/endgame/atamakin';

test('drill: tap and drag pieces from the stand, replies are played, progress is kept', async ({ page }) => {
  await page.goto(`${ENTRY}?mode=drill`);
  await studioReady(page);
  await expect(page.getByRole('button', { name: 'Drill', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('tab', { name: /Drills/ }).click();
  await page.locator('.drill-row', { hasText: 'Practice Positions' }).click();
  const gold = page.getByRole('button', { name: 'Drop Gold' });

  // A legal move that is not the line's move is rejected.
  await gold.click();
  let p = await squareCenter(page, '4c');
  await page.mouse.click(p.x, p.y);
  await expect(page.locator('.drill-wrong')).toBeVisible();

  // Tap-to-select, tap the destination.
  await gold.click();
  p = await squareCenter(page, '5c');
  await page.mouse.click(p.x, p.y);
  await expect(page.locator('.commentary-move')).toHaveText('2. K-5a'); // Gote's stored reply

  // Drag from the stand to the board.
  const g = await gold.boundingBox();
  p = await squareCenter(page, '5b');
  if (!g) throw new Error('no gold in hand');
  await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2);
  await page.mouse.down();
  await page.mouse.move(p.x, p.y + 60, { steps: 6 });
  await page.mouse.move(p.x, p.y, { steps: 6 });
  await page.mouse.up();
  await expect(page.locator('.commentary-move')).toHaveText('Solved! Mistakes: 1');
  await expect(page.locator('.commentary .chip-mate')).toBeVisible();
  await expect(page.locator('.badge-row')).toContainText('1/8 drills');

  await page.goto('/en/endgame');
  await expect(page.locator('[data-entry-id="endgame/atamakin"] [data-drills]')).toHaveText('1/8 drills');
});

test('drill hint shows the piece, then the move', async ({ page }) => {
  await page.goto(`${ENTRY}?mode=drill`);
  await studioReady(page);
  await loadCard(page, 1);
  const hint = page.getByRole('button', { name: 'Hint (h)' });
  await hint.click();
  await expect(page.locator('.hand-hinted')).toHaveCount(1);
  await hint.click();
  await expect(page.locator('.commentary-foot')).toContainText('Hint: G*5b');
});

test('drill: keyboard only — pick from the stand, move the cursor, play the move', async ({ page }) => {
  await page.goto(`${ENTRY}?mode=drill`);
  await studioReady(page);
  await loadCard(page, 1); // basic: G*5b mates
  await page.getByRole('button', { name: 'Drop Gold' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.studio-board-focus')).toBeFocused();
  await page.keyboard.press('ArrowUp'); // cursor appears on 5e
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowUp'); // 5e → 5b
  await expect(page.locator('.studio-dock [aria-live="polite"]').first()).toContainText('5b');
  await expect(page.locator('.studio-dock [aria-live="polite"]').first()).toContainText('you can move here');
  await page.keyboard.press('Enter');
  await expect(page.locator('.commentary-move')).toHaveText('Solved! Mistakes: 0');
});

test('saving persists and shows on the category card and the Saved page', async ({ page }) => {
  await page.goto(ENTRY);
  await studioReady(page);
  const btn = page.getByRole('button', { name: 'Save this entry' });
  await btn.click();
  await expect(page.getByRole('button', { name: 'Remove from saved' })).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/en/endgame');
  await expect(page.locator('[data-entry-id="endgame/atamakin"] [data-bookmark-mark]')).toBeVisible();
  // The Saved page (header link, or the tab bar on phones): saved first, recently studied below.
  const tab = page.locator('.tabbar').getByRole('link', { name: 'Saved' });
  if (await tab.isVisible()) await tab.click();
  else await page.locator('header').getByRole('link', { name: 'Saved' }).click();
  await expect(page).toHaveURL(/\/en\/saved$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Saved');
  await expect(page.locator('[data-saved-list] [data-entry-id]')).toHaveAttribute('data-entry-id', 'endgame/atamakin');
  await expect(page.locator('[data-saved-empty]')).toBeHidden();
  await expect(page.locator('[data-recent-list] [data-entry-id]').first()).toHaveAttribute(
    'data-entry-id',
    'endgame/atamakin',
  );
});

test('auto-play starts only on an explicit press and stops at the end', async ({ page }) => {
  await page.goto(ENTRY);
  await loadCard(page, 2);
  const heading = page.locator('.commentary-move');
  await page.waitForTimeout(1500);
  await expect(heading).toHaveText('Conditions'); // nothing moves by itself
  await page.getByRole('button', { name: 'Auto-play line (space)' }).click();
  await expect(heading).toHaveText('2. Kx5b', { timeout: 5000 });
  await expect(page.getByRole('button', { name: 'Auto-play line (space)' })).toHaveAttribute('aria-pressed', 'false');
});

test('auto-play is disabled under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(ENTRY);
  await loadCard(page, 2);
  await expect(page.getByRole('button', { name: 'Auto-play line (space)' })).toBeDisabled();
});

test('swiping the commentary card steps through the line', async ({ page }) => {
  await page.goto(ENTRY);
  await loadCard(page, 2);
  const swipe = (dx: number) =>
    page.getByTestId('commentary').evaluate((el, d) => {
      const r = el.getBoundingClientRect();
      const y = r.y + r.height / 2;
      const x0 = r.x + r.width / 2;
      const touch = (x: number) => new Touch({ identifier: 1, target: el, clientX: x, clientY: y });
      el.dispatchEvent(new TouchEvent('touchstart', { touches: [touch(x0)], bubbles: true }));
      el.dispatchEvent(new TouchEvent('touchend', { changedTouches: [touch(x0 + d)], bubbles: true }));
    }, dx);
  await swipe(-120);
  await expect(page.locator('.commentary-move')).toHaveText('1. G*5b');
  await swipe(120);
  await expect(page.locator('.commentary-move')).toHaveText('Conditions');
});

test('a step forward slides the piece; load, jumps and reduced motion do not animate', async ({ page }) => {
  await page.goto('/ja/castle/mino-gakoi');
  await loadCard(page, 1); // the build line: board moves from the start position
  const slid = page.locator('.studio-dock svg.shogi-board .piece-slide');
  await expect(slid).toHaveCount(0);
  await page.locator('.studio-board-focus').focus();
  await page.keyboard.press('Home');
  await expect(slid).toHaveCount(0);
  await page.keyboard.press('ArrowRight');
  await expect(slid).toHaveCount(1);
  const name = await slid.evaluate((el) => getComputedStyle(el).animationName);
  expect(name).toBe('piece-slide');
  await page.keyboard.press('End'); // a jump
  await expect(slid).toHaveCount(0);
  await page.keyboard.press('ArrowLeft'); // stepping back
  await expect(slid).toHaveCount(0);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowRight');
  await expect(slid).toHaveCount(1);
  expect(await slid.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
});
