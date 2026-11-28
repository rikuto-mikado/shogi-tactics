/**
 * Inline SVG paths for the navigation icons (24×24, stroked, currentColor). Category icons
 * are simple marks, not piece kanji, so they read at 20px without the glyph sprite.
 */
export const ICONS = {
  // strategy: a plan — a path with an arrow head
  strategy: 'M4 19c4 0 4-6 8-6s4-6 8-6M15 7h5v5',
  // castle: a shield
  castle: 'M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z',
  // tesuji: a spark
  tesuji: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18',
  // endgame: a target
  endgame: 'M12 3a9 9 0 1 0 0.01 0M12 7.5a4.5 4.5 0 1 0 0.01 0M12 11.5v1',
  search: 'M11 4.5a6.5 6.5 0 1 0 0.01 0M16 16l4.5 4.5',
  saved: 'M6 4h12v17l-6-4-6 4z',
} as const;
