import { expect, type Page } from '@playwright/test';

/** Wait until the studio island has hydrated. */
export async function studioReady(page: Page): Promise<void> {
  await expect(page.locator('astro-island').first()).not.toHaveAttribute('ssr', /.*/);
}

/** Load the n-th <Board> card of the article into the studio board. */
export async function loadCard(page: Page, n: number): Promise<void> {
  await studioReady(page);
  await page.locator(`[data-card="${n}"] [data-load-card]`).click();
  await expect(page.locator(`[data-card="${n}"]`)).toHaveAttribute('data-active', '');
}

/** Client coordinates of a square's centre on the studio board (handles crop and flip). */
export async function squareCenter(page: Page, usi: string): Promise<{ x: number; y: number }> {
  return page.evaluate((u) => {
    const svg = document.querySelector<SVGSVGElement>('.studio-overlay');
    const board = document.querySelector<SVGSVGElement>('.studio-dock svg.shogi-board');
    if (!svg || !board) throw new Error('no studio board');
    // The file labels are the first texts of .coords; derive the crop from them.
    const file = Number(u[0]);
    const rank = u.charCodeAt(1) - 96;
    const fileTexts = [...board.querySelectorAll('.coords text')].map((t) => t.textContent ?? '');
    const toNum = (s: string): number => {
      const fw = '０１２３４５６７８９'.indexOf(s);
      if (fw >= 0) return fw;
      const kj = '〇一二三四五六七八九'.indexOf(s);
      if (kj >= 0) return kj;
      const letter = 'abcdefghi'.indexOf(s);
      if (letter >= 0) return letter + 1;
      return Number(s);
    };
    const nums = fileTexts.map(toNum);
    // coords: files first (cols), then ranks (rows)
    const vb = svg.viewBox.baseVal;
    const cols = (vb.width - 6 - 18) / 40;
    const files = nums.slice(0, cols);
    const ranks = nums.slice(cols);
    const col = files.indexOf(file);
    const row = ranks.indexOf(rank);
    const r = svg.getBoundingClientRect();
    const x = 6 + col * 40 + 20;
    const y = 18 + row * 44 + 22;
    return { x: r.x + (x * r.width) / vb.width, y: r.y + (y * r.height) / vb.height };
  }, usi);
}
