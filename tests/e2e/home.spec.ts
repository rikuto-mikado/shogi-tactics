/** Home page and header search (CLAUDE.md §12): search, local progress, continue / start here. */
import { type Page, expect, test } from '@playwright/test';

/** The header search box (on narrow screens it opens from the search button). */
async function searchBox(page: Page) {
  const toggle = page.locator('[data-search-toggle]');
  if (await toggle.isVisible()) await toggle.click();
  const box = page.getByRole('combobox', { name: /Search entries|項目を検索/ });
  await expect(box).toBeVisible();
  return box;
}

const QUERIES = [
  // Japanese: kanji name, kana reading, romaji, alias.
  ['ja', 'やぐら', '矢倉', '/ja/strategy/yagura'], // exact reading first; 矢倉囲い follows
  ['ja', 'やぐらがこい', '矢倉囲い', '/ja/castle/yagura-gakoi'],
  ['ja', 'mino', '美濃囲い', '/ja/castle/mino-gakoi'],
  ['ja', 'たれふ', '垂れ歩', '/ja/tesuji/tarefu'],
  ['ja', '美濃囲い', '美濃囲い', '/ja/castle/mino-gakoi'],
  ['ja', '本美濃', '美濃囲い', '/ja/castle/mino-gakoi'],
  // English: English name and romaji.
  ['en', 'Dangling Pawn', 'Dangling Pawn', '/en/tesuji/tarefu'],
  ['en', 'tarefu', 'Dangling Pawn', '/en/tesuji/tarefu'],
  ['en', 'mino', 'Mino Castle', '/en/castle/mino-gakoi'],
] as const;

for (const [lang, q, title, url] of QUERIES) {
  test(`header search (${lang}): "${q}" → ${title}`, async ({ page }) => {
    // Any page has the search; use an entry page for Japanese to show it is not home-only.
    await page.goto(lang === 'ja' ? '/ja/endgame/atamakin' : `/${lang}`);
    const box = await searchBox(page);
    await box.fill(q);
    await expect(box).toHaveAttribute('aria-expanded', 'true');
    const options = page.getByRole('listbox').getByRole('option');
    // Name matches come first: the entry the query names is the first suggestion.
    await expect(options.first()).toHaveText(title);
    if (q === 'やぐら') await expect(options.nth(1)).toHaveText('矢倉囲い');
    // Keyboard only: arrow down to the entry, Enter opens it.
    await box.press('ArrowDown');
    const active = await box.getAttribute('aria-activedescendant');
    await expect(page.locator(`#${active ?? 'none'}`)).toHaveText(title);
    await box.press('Enter');
    await page.waitForURL((u) => u.pathname.replace(/\/$/, '') === url);
  });
}

test('header search: Esc closes, submitting opens the search page with the query', async ({ page }) => {
  await page.goto('/en');
  const box = await searchBox(page);
  await box.fill('mino');
  await expect(page.getByRole('option').first()).toBeVisible();
  await box.press('Escape');
  await expect(page.getByRole('listbox')).toBeHidden();
  await expect(box).toHaveAttribute('aria-expanded', 'false');
  await box.press('Enter');
  await expect(page).toHaveURL(/\/en\/search\?q=mino$/);
  // The search page runs the query (full-text ranking is Pagefind's own).
  await expect(page.locator('.pagefind-ui__search-input')).toHaveValue('mino');
  await expect(page.locator('.pagefind-ui__result-link').first()).toBeVisible();
});

test('without history the continue section stays hidden; start here shows three entries', async ({ page }) => {
  await page.goto('/en');
  await expect(page.locator('[data-continue]')).toBeHidden();
  await expect(page.locator('[data-start-list] .entry-card:visible')).toHaveCount(3);
  await expect(page.locator('[data-stat-saved]')).toHaveText('0');
});

test('hero CTAs go to the Castles and Strategies pages', async ({ page }) => {
  await page.goto('/ja');
  await page.getByRole('link', { name: '学習をはじめる' }).click();
  await expect(page).toHaveURL(/\/ja\/castle(\.html)?$/);
  await page.goto('/en');
  await page.getByRole('link', { name: 'Learn strategies' }).click();
  await expect(page).toHaveURL(/\/en\/strategy(\.html)?$/);
});

test('visits and solved drills show up on the home page', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'shogi-tactics:progress',
      JSON.stringify({ drills: { 'endgame/atamakin#basic': true }, bookmarks: ['tesuji/tarefu'] }),
    );
  });
  await page.goto('/en/tesuji/tarefu');
  await expect(page.locator('[data-entry-page]')).toHaveCount(1);
  await page.goto('/en/castle/mino-gakoi');
  await page.goto('/en');
  const cont = page.locator('[data-continue]');
  await expect(cont).toBeVisible();
  await expect(cont.locator('[data-entry-id]')).toHaveCount(2);
  await expect(cont.locator('[data-entry-id]').first()).toHaveAttribute('data-entry-id', 'castle/mino-gakoi');
  await expect(cont.locator('.thumb-board use.piece-glyph').first()).toBeAttached(); // real pieces
  await expect(page.locator('[data-stat-saved]')).toHaveText('1');
  await expect(page.locator('[data-pillar="endgame"]')).toHaveText(/^1\/\d+ drills$/);
  await expect(page.locator('[data-pillar="castle"]')).toHaveText(/^0\/\d+ drills$/);
});

test('storage failures leave the static page intact', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('blocked');
      },
    });
  });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/ja');
  await expect(page.locator('[data-continue]')).toBeHidden();
  await expect(page.locator('[data-start-list] .entry-card:visible')).toHaveCount(3);
  await expect(page.locator('[data-stat-saved]')).toHaveText('0');
  expect(errors).toEqual([]);
});

test('hero board is the full-quality static board with real pieces', async ({ page }) => {
  await page.goto('/ja');
  const board = page.locator('.home-hero-board svg.shogi-board');
  await expect(board).toHaveAttribute('role', 'img');
  await expect(board.locator('use.piece-glyph')).toHaveCount(40);
  await expect(page.locator('.home-hero-board figcaption a')).toHaveAttribute('href', '/ja/castle/mino-gakoi');
  await expect(page.locator('.pillar-card')).toHaveCount(4);
  await expect(page.locator('.pillar-card .thumb-board').first()).toHaveAttribute('width', '181'); // 9×9
  await expect(page.locator('.home-hero-title .home-accent')).toHaveText('なぜ');
});

test('Saved page without storage shows its empty states', async ({ page }) => {
  await page.goto('/ja/saved');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('保存済み');
  await expect(page.locator('[data-saved-empty]')).toBeVisible();
  await expect(page.locator('[data-recent-empty]')).toBeVisible();
});

test('castle cards show only the own side; other boards stay full 9×9', async ({ page }) => {
  await page.goto('/ja/castle');
  const thumb = page.locator('.entry-card .thumb-board').first();
  await expect(thumb).toHaveAttribute('width', '181');
  // Sente's view: every piece is upright (none rotated 180°).
  expect(await thumb.locator('g[transform*="rotate(180)"]').count()).toBe(0);
  expect(await thumb.locator('.piece').count()).toBeGreaterThan(0);
});

test('phones get a bottom tab bar instead of the header nav', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile-360');
  await page.goto('/ja/castle');
  const bar = page.getByRole('navigation', { name: 'カテゴリー・保存' });
  await expect(bar).toBeVisible();
  await expect(bar.getByRole('link', { name: '囲い' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('navigation', { name: 'メインナビゲーション' })).toBeHidden();
  await expect(bar.locator('.tabbar-item')).toHaveCount(5); // four categories + Saved
  await expect(page.locator('header [data-search-toggle]')).toBeVisible(); // search stays in the header
  for (const el of await bar.locator('.tabbar-item').all()) {
    const box = await el.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
  }
});

test('category search narrows the cards by name, including the entries under a hub', async ({ page }) => {
  await page.goto('/ja/castle');
  const q = page.getByRole('searchbox', { name: '囲いの中を検索' });
  await q.fill('やぐら');
  await expect(page.locator('[data-entry-id="castle/yagura-gakoi"]')).toBeVisible();
  await expect(page.locator('[data-entry-id="castle/mino-gakoi"]')).toBeHidden();
  await expect(page.locator('[data-count]')).toContainText('件を表示');
  // no match shows the empty note; Esc clears the box
  await q.fill('zzzz');
  await expect(page.locator('.entry-card:not([hidden])')).toHaveCount(0);
  await expect(page.locator('[data-filter-none]')).toBeVisible();
  await q.press('Escape');
  await expect(q).toHaveValue('');
  await expect(page.locator('[data-entry-id="castle/mino-gakoi"]')).toBeVisible();

  await page.goto('/en/strategy');
  await page.getByRole('searchbox', { name: 'Search Strategies' }).fill('kakukokan');
  await expect(page.locator('[data-entry-id="strategy/shikenbisha"]')).toBeVisible(); // a child's name
});

test('card grids show three cards across on wide screens', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile-360');
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/ja');
  const tops = await page
    .locator('[data-start-list] .entry-card:not([hidden])')
    .evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
  expect(tops).toHaveLength(3);
  expect(new Set(tops).size).toBe(1);
  await page.goto('/ja/castle');
  const cols = await page
    .locator('.card-grid')
    .first()
    .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  expect(cols).toBe(3);
  // no horizontal overflow from the card text next to the board
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1280);
});
