/**
 * Deep-content machinery on nested pages (docs/deep-content-plan.md §1, E1).
 * Uses the test-only fixture entries loaded by ST_FIXTURES=1 (tests/fixtures/README.md).
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { loadCard, studioReady } from './helpers.ts';

const HUB = '/strategy/fixture-hub';
const GROUP = `${HUB}/fixture-group`;
const MATCHUP = `${HUB}/tai-fixture`;

test('nested URLs render in both languages with breadcrumbs through the parents', async ({ page }) => {
  await page.goto(`/en${MATCHUP}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fixture Hub vs. Fixture Opponent');
  // The breadcrumb is hidden on phones (the back button leads to the parent instead).
  const crumbs = page.locator('.studio-crumbs');
  await expect(crumbs).toHaveAttribute('aria-label', 'Breadcrumb');
  await expect(crumbs.locator('a', { hasText: 'Fixture Hub' })).toHaveAttribute('href', `/en${HUB}`);
  await expect(crumbs.locator('a', { hasText: 'Fixture Group' })).toHaveAttribute('href', `/en${GROUP}`);
  await expect(page.getByRole('link', { name: 'Back to Fixture Group' })).toHaveAttribute('href', `/en${GROUP}`);
  await page.goto(`/ja${MATCHUP}`);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
});

test('language switch on a nested page lands on the same nested page', async ({ page }) => {
  await page.goto(`/ja${MATCHUP}`);
  await page.getByRole('link', { name: '英語版を表示' }).click();
  await expect(page).toHaveURL(new RegExp(`/en${MATCHUP}$`));
  await expect(page.locator('link[hreflang="ja"]')).toHaveAttribute('href', new RegExp(`/ja${MATCHUP}$`));
});

test('the hub map is generated from children, grouped, with planned children in preview builds', async ({ page }) => {
  await page.goto(`/en${HUB}`);
  const map = page.locator('.child-map');
  await expect(map.getByRole('heading', { name: 'Fixture Group' })).toBeVisible();
  await expect(map.getByRole('link', { name: 'vs. Fixture Opponent' })).toHaveAttribute('href', `/en${MATCHUP}`);
  await expect(map).toContainText('A test matchup.');
  await expect(map).toContainText('vs. Planned Opponent');
  await expect(map.getByRole('link', { name: 'vs. Planned Opponent' })).toHaveCount(0);
});

test('a branch shows where it continues from and numbers moves from the trunk', async ({ page }) => {
  await page.goto(`/en${MATCHUP}`);
  const fig = page.locator('#pos-main');
  await expect(fig.locator('.board-from')).toContainText('after move 4');
  await expect(fig.locator('.board-from a')).toHaveAttribute('href', '#pos-start');
  await expect(fig.locator('.diagram-moves li').first()).toContainText('5.');
  const start = page.locator('#pos-start .board-from a');
  await expect(start).toHaveAttribute('href', `/en${HUB}#pos-order`);
});

test('view: gote starts the board flipped', async ({ page }) => {
  await page.goto(`/en${MATCHUP}`);
  const flip = page.getByRole('button', { name: 'Flip board (f)' });
  await loadCard(page, Number(await page.locator('#pos-var-a').getAttribute('data-card')));
  await expect(flip).toHaveAttribute('aria-pressed', 'true');
  await loadCard(page, Number(await page.locator('#pos-main').getAttribute('data-card')));
  await expect(flip).toHaveAttribute('aria-pressed', 'false');
});

test('branch chips offer the lines that start at the current move', async ({ page }) => {
  await page.goto(`/en${MATCHUP}`);
  await loadCard(page, Number(await page.locator('#pos-main').getAttribute('data-card')));
  const foot = page.locator('.commentary-foot');
  await expect(foot).toContainText('Lines');
  await expect(foot.locator('.pill-main')).toContainText('main');
  // mistake-b starts from the main line at move 0 with a different move.
  const branch = foot.locator('.pill-move:not(.pill-main)').first();
  await branch.click();
  await expect(page.locator('#pos-mistake-b')).toHaveAttribute('data-active', '');
  await expect(page.locator('.commentary-move')).toContainText('5.');
});

test('variation summary and sourced assessments render', async ({ page }) => {
  await page.goto(`/en${MATCHUP}`);
  const table = page.locator('table.variation-summary');
  await expect(table.getByRole('rowheader')).toHaveText(['Main line', 'Variation A']);
  await expect(table).toContainText('Unclear');
  await expect(page.locator('.assess').first()).toContainText('(source: Fixture source, 2026)');
});

test('"Appears in" links back from a featured entry', async ({ page }) => {
  await page.goto('/en/endgame/atamakin');
  await expect(page.getByRole('heading', { name: 'Appears in' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'vs. Fixture Opponent' })).toHaveAttribute('href', `/en${MATCHUP}`);
});

for (const scheme of ['dark'] as const) {
  for (const path of [`/en${HUB}`, `/ja${MATCHUP}`, `/en${MATCHUP}`]) {
    test(`axe: ${path} (${scheme})`, async ({ page }) => {
      await page.goto(path);
      await studioReady(page);
      await page.waitForLoadState('networkidle');
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} — ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
    });
  }
}
