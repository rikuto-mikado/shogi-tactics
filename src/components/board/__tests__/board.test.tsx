import { renderToStaticMarkup } from 'preact-render-to-string';
import { describe, expect, it } from 'vitest';
import { parseSfen, toSquare } from '../../../lib/shogi/index.ts';
import { BoardSvg } from '../BoardSvg.tsx';
import { GLYPHS } from '../glyphs.generated.ts';
import { glyphDefs } from '../glyph-sprite.ts';
import { Hand } from '../Hand.tsx';
import { PIECE_SCALE, PieceGraphic, glyphId, isUpsideDown } from '../Piece.tsx';
import { KANJI_MIN_CELL, THUMB_CELL_H, THUMB_CELL_W, THUMB_SIZE, ThumbSvg } from '../ThumbSvg.tsx';
import { StudioBoard } from '../../studio/StudioBoard.tsx';
import type { MoveInput } from '../../studio/useMoveInput.ts';
import type { BoardLabels } from '../types.ts';
import { cellXY, makeLayout, realEdges } from '../geometry.ts';

const pos = (s: string) => {
  const r = parseSfen(s);
  if (!r.ok) throw new Error(r.error.detail);
  return r.value;
};

describe('geometry', () => {
  it('puts file 9 on the left and rank 1 on top when not flipped', () => {
    const l = makeLayout(undefined, false);
    expect(cellXY(l, toSquare(9, 1))).toEqual({ x: l.x0, y: l.y0 });
    expect(cellXY(l, toSquare(1, 9)).x).toBeGreaterThan(cellXY(l, toSquare(9, 9)).x);
  });
  it('rotates 180° when flipped', () => {
    const l = makeLayout(undefined, true);
    expect(cellXY(l, toSquare(1, 9))).toEqual({ x: l.x0, y: l.y0 });
  });
  it('marks only real board edges as solid when cropped', () => {
    const l = makeLayout({ files: [3, 7], ranks: [1, 4] }, false);
    expect(realEdges(l)).toEqual({ top: true, right: false, bottom: false, left: false });
    expect(realEdges(makeLayout({ files: [1, 5], ranks: [6, 9] }, false))).toEqual({
      top: false,
      right: true,
      bottom: true,
      left: false,
    });
  });
});

describe('BoardSvg', () => {
  const render = (sfen: string, extra: Partial<Parameters<typeof BoardSvg>[0]> = {}) =>
    renderToStaticMarkup(
      <BoardSvg
        position={pos(sfen)}
        layout={makeLayout(undefined, false)}
        ariaLabel="label"
        coordStyle="ja"
        pieceStyle="kanji"
        {...extra}
      />,
    );

  it('renders an accessible SVG with Japanese coordinates', () => {
    const html = render('4k4/9/9/9/9/9/9/9/4K4 b - 1');
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="label"');
    expect(html).toContain('９');
    expect(html).toContain('一');
  });
  it('uses letter coordinates in English style', () => {
    const html = render('4k4/9/9/9/9/9/9/9/4K4 b - 1', { coordStyle: 'en' });
    expect(html).toMatch(/>a<\/text>/);
    expect(html).toMatch(/>i<\/text>/);
  });
  it('draws both kings with the 玉 glyph path and only Gote upside down', () => {
    const html = render('4k4/9/9/9/9/9/9/9/4K4 b - 1');
    expect(html.match(/href="#stg-K"/g)?.length).toBe(2);
    expect(html.match(/rotate\(180\)/g)?.length).toBe(1);
  });
  it('marks promoted pieces and uses the single-glyph promoted faces', () => {
    const html = render('4k4/9/9/9/4+S4/9/9/9/4K4 b - 1');
    expect(html).toContain('piece promoted');
    expect(html).toContain('href="#stg-pS"');
    expect(GLYPHS['+S']?.ch).toBe('全');
  });
  it('sizes pieces by kind: King > Rook/Bishop > Gold/Silver > Knight > Lance > Pawn', () => {
    const order = (['K', 'R', 'G', 'N', 'L', 'P'] as const).map((k) => PIECE_SCALE[k]);
    expect([...order].sort((a, b) => b - a)).toEqual(order);
    expect(new Set(order).size).toBe(order.length);
    expect(PIECE_SCALE.R).toBe(PIECE_SCALE.B);
    expect(PIECE_SCALE.G).toBe(PIECE_SCALE.S);
  });
  it('slides the last move only when asked', () => {
    const lastMove = { type: 'move', from: toSquare(5, 7), to: toSquare(5, 6), promote: false } as const;
    expect(render('4k4/9/9/9/9/4P4/9/9/4K4 w - 1', { lastMove })).not.toContain('piece-slide');
    const html = render('4k4/9/9/9/9/4P4/9/9/4K4 w - 1', { lastMove, slideKey: 1 });
    expect(html).toContain('piece-slide');
    expect(html).toContain('--sy:44px'); // from one rank below
  });
  it('renders letter pieces', () => {
    const html = render('4k4/9/9/9/4+R4/9/9/9/4K4 b - 1', { pieceStyle: 'letter' });
    expect(html).toContain('+R');
  });
});

/**
 * Piece orientation (CLAUDE.md §9.1): upside down iff (color === 'w') !== flip, on the
 * board, in the piece stands, and in the thumbnails. Regression tests for both orientations.
 */
describe('piece orientation', () => {
  const upsideCount = (html: string): number => html.match(/rotate\(180\)/g)?.length ?? 0;
  const board = (sfen: string, flip: boolean) =>
    renderToStaticMarkup(
      <BoardSvg
        position={pos(sfen)}
        layout={makeLayout(undefined, flip)}
        ariaLabel=""
        coordStyle="en"
        pieceStyle="kanji"
      />,
    );

  it('follows the rule for every colour and orientation', () => {
    expect(isUpsideDown('b', false)).toBe(false);
    expect(isUpsideDown('w', false)).toBe(true);
    expect(isUpsideDown('b', true)).toBe(true);
    expect(isUpsideDown('w', true)).toBe(false);
  });
  it('turns Gote over on the normal board and Sente over on the flipped board', () => {
    // Sente: king + gold; Gote: king only.
    expect(upsideCount(board('4k4/9/9/9/9/9/9/4G4/4K4 b - 1', false))).toBe(1);
    expect(upsideCount(board('4k4/9/9/9/9/9/9/4G4/4K4 b - 1', true))).toBe(2);
  });
  it('draws the upside-down piece pointing down on screen', () => {
    const html = renderToStaticMarkup(
      <svg>
        <PieceGraphic piece={{ kind: 'P', promoted: false }} cx={0} cy={0} upside pieceStyle="kanji" />
      </svg>,
    );
    // The shadow outline is in screen space: its apex (first point) is below the centre.
    const apex = /class="piece"><polygon points="([^"]+)"/.exec(html)?.[1]?.split(' ')[0]?.split(',');
    expect(Number(apex?.[1])).toBeGreaterThan(0);
  });
  it("turns the top player's piece stand over like their pieces", () => {
    const hand = { P: 2, L: 0, N: 0, S: 1, G: 0, B: 0, R: 0 } as const;
    const labels = { hand: 'hand', handNone: 'none', handRest: 'rest', sente: 'Sente', gote: 'Gote' };
    const stand = (color: 'b' | 'w', flip: boolean) =>
      renderToStaticMarkup(
        <Hand color={color} flip={flip} hand={hand} rest={false} pieceStyle="kanji" labels={labels} lang="en" />,
      );
    expect(upsideCount(stand('w', false))).toBe(2);
    expect(upsideCount(stand('b', false))).toBe(0);
    expect(upsideCount(stand('b', true))).toBe(2);
    expect(upsideCount(stand('w', true))).toBe(0);
    expect(stand('b', false)).toContain('×2');
  });
  it('turns the promotion chooser pieces over by the same rule', () => {
    // Gote's silver on 5f can go to 5g with or without promotion.
    const p = pos('4k4/9/9/9/9/4s4/9/9/4K4 w - 1');
    const from = toSquare(5, 6);
    const to = toSquare(5, 7);
    const input: MoveInput = {
      selection: { type: 'square', sq: from },
      targets: [],
      pending: [
        { type: 'move', from, to, promote: true },
        { type: 'move', from, to, promote: false },
      ],
      drag: null,
      canPickHand: () => false,
      pickHand: () => undefined,
      squareDown: () => undefined,
      bindDrop: () => undefined,
      choose: () => undefined,
      cancel: () => undefined,
    };
    const chooser = (flip: boolean): string => {
      const html = renderToStaticMarkup(
        <StudioBoard
          position={p}
          layout={makeLayout(undefined, flip)}
          ariaLabel=""
          coordStyle="en"
          pieceStyle="kanji"
          lastMove={null}
          rest={false}
          labels={BOARD_LABELS}
          lang="en"
          input={input}
          promote={{ question: '?', yes: 'Promote', no: 'Keep' }}
          dropLabel={() => ''}
        />,
      );
      return html.slice(html.indexOf('promote-chooser'));
    };
    expect(chooser(false)).toContain('href="#stg-pS"');
    expect(chooser(false)).toContain('class="promote-btn is-yes"'); // classes not glued together
    expect(upsideCount(chooser(false))).toBe(2);
    expect(upsideCount(chooser(true))).toBe(0);
  });
  it('turns thumbnail pieces over by the same rule', () => {
    const thumb = (flip: boolean) =>
      renderToStaticMarkup(<ThumbSvg position={pos('4k4/9/9/9/9/9/9/9/4K4 b - 1')} flip={flip} />);
    expect(upsideCount(thumb(false))).toBe(1);
    expect(upsideCount(thumb(true))).toBe(1);
    // Board order is rank 1 first: Gote's king is upside down unflipped, Sente's when flipped.
    const groups = (html: string) => html.split('<g class="piece"').slice(1);
    expect(groups(thumb(false)).map((g) => g.includes('rotate(180)'))).toEqual([true, false]);
    expect(groups(thumb(true)).map((g) => g.includes('rotate(180)'))).toEqual([false, true]);
  });
});

const BOARD_LABELS: BoardLabels = {
  board: 'board',
  first: 'first',
  prev: 'prev',
  next: 'next',
  last: 'last',
  flip: 'flip',
  coords: 'coords',
  pieceStyle: 'pieceStyle',
  moves: 'moves',
  start: 'start',
  hand: 'hand',
  handNone: 'handNone',
  handRest: 'handRest',
  sente: 'sente',
  gote: 'gote',
  keyboardHint: 'keyboardHint',
  continues: 'continues',
  badMove: 'badMove',
  tools: 'tools',
  influence: 'influence',
  influenceLegend: 'influenceLegend',
  copySfen: 'copySfen',
  copied: 'copied',
  saveSvg: 'saveSvg',
  savePng: 'savePng',
  exportFailed: 'exportFailed',
};

describe('glyph sprite', () => {
  it('defines a path for every piece face the board can reference', () => {
    const defs = glyphDefs();
    for (const kind of ['K', 'R', 'B', 'G', 'S', 'N', 'L', 'P'] as const) {
      expect(defs).toContain(`id="${glyphId({ kind, promoted: false })}"`);
      if (!['K', 'G'].includes(kind)) expect(defs).toContain(`id="${glyphId({ kind, promoted: true })}"`);
    }
    expect(Object.keys(GLYPHS)).toHaveLength(14);
  });
  it('can be limited to the glyphs in use (OG images)', () => {
    expect(glyphDefs(['stg-K'])).toMatch(/^<path id="stg-K" d="M[^"]+"\/>$/);
  });
});

describe('thumbnail renderer', () => {
  it('always draws the full 9×9 board in whole pixels with a 1px crisp grid', () => {
    const html = renderToStaticMarkup(<ThumbSvg position={pos('4k4/9/9/9/9/9/9/9/4K4 b - 1')} flip={false} />);
    expect(THUMB_SIZE).toEqual({ width: 9 * THUMB_CELL_W + 1, height: 9 * THUMB_CELL_H + 1 });
    expect(html).toContain(`width="${THUMB_SIZE.width}" height="${THUMB_SIZE.height}"`);
    expect(html.match(/<line /g)?.length).toBe(20); // 10 vertical + 10 horizontal
    expect(html).toContain('shape-rendering="crispEdges"');
    expect(html).toMatch(/x1="0\.5"/);
  });
  it('always draws real pieces (wood body + kanji path), never silhouettes', () => {
    const html = renderToStaticMarkup(<ThumbSvg position={pos('k8/9/9/9/9/9/9/9/8K b - 1')} flip={false} />);
    expect(html.match(/class="piece-body"/g)?.length).toBe(2);
    expect(html.match(/href="#stg-K"/g)?.length).toBe(2);
    expect(html).not.toContain('thumb-piece');
    expect(KANJI_MIN_CELL).toBeGreaterThanOrEqual(19);
    expect(THUMB_CELL_W).toBeGreaterThanOrEqual(KANJI_MIN_CELL);
  });
  it('puts pieces in the right corner for both orientations', () => {
    // Sente's king on 1i: bottom-right unflipped, top-left flipped.
    const at = (flip: boolean) => {
      const html = renderToStaticMarkup(<ThumbSvg position={pos('9/9/9/9/9/9/9/9/8K b - 1')} flip={flip} />);
      const m = /translate\(([\d.]+) ([\d.]+)\) scale/.exec(html);
      return [Number(m?.[1]), Number(m?.[2])];
    };
    expect(at(false)).toEqual([8 * THUMB_CELL_W + 0.5 + THUMB_CELL_W / 2, 8 * THUMB_CELL_H + 0.5 + THUMB_CELL_H / 2]);
    expect(at(true)).toEqual([0.5 + THUMB_CELL_W / 2, 0.5 + THUMB_CELL_H / 2]);
  });
});

describe('castle card thumbnails', () => {
  it("keep only the viewer's own pieces", async () => {
    const { ownPiecesOnly } = await import('../card-thumb.ts');
    const start = pos('lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1');
    const sente = ownPiecesOnly(start, 'b');
    expect(sente.board.filter(Boolean)).toHaveLength(20);
    expect(sente.board.every((p) => p === null || p.color === 'b')).toBe(true);
    expect(ownPiecesOnly(start, 'w').board.every((p) => p === null || p.color === 'w')).toBe(true);
  });
});
