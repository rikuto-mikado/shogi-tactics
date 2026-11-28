import { describe, expect, it } from 'vitest';
import { formatMove } from '../notation/index.ts';
import { applyMove } from '../position.ts';
import { STARTING_SFEN } from '../sfen.ts';
import type { Position } from '../types.ts';
import { mv, pos } from './helpers.ts';

const ja = (p: Position, usi: string, prev?: string): string =>
  formatMove(p, mv(usi), { locale: 'ja', prev: prev ? mv(prev) : undefined });
const en = (p: Position, usi: string): string => formatMove(p, mv(usi), { locale: 'en' });

describe('basic notation', () => {
  const start = pos(STARTING_SFEN);
  it('formats a pawn push', () => {
    expect(ja(start, '7g7f')).toBe('▲７六歩');
    expect(en(start, '7g7f')).toBe('P-7f');
  });
  it('formats a promotion capture and a recapture (同)', () => {
    const p2 = applyMove(applyMove(start, mv('7g7f')), mv('3c3d'));
    expect(ja(p2, '8h2b+')).toBe('▲２二角成');
    expect(en(p2, '8h2b+')).toBe('Bx2b+');
    const p3 = applyMove(p2, mv('8h2b+'));
    expect(ja(p3, '3a2b', '8h2b+')).toBe('△同　銀');
    expect(en(p3, '3a2b')).toBe('Sx2b');
  });
  it('formats declined promotion', () => {
    const p = pos('4k4/9/9/6S2/9/9/9/9/4K4 b - 1');
    expect(ja(p, '3d3c+')).toBe('▲３三銀成');
    expect(en(p, '3d3c+')).toBe('S-3c+');
    expect(ja(p, '3d3c')).toBe('▲３三銀不成');
    expect(en(p, '3d3c')).toBe('S-3c=');
  });
  it('names promoted pieces', () => {
    const p = pos('4k4/9/9/9/4+B4/9/9/9/K8 b - 1');
    expect(ja(p, '5e4d')).toBe('▲４四馬');
    expect(en(p, '5e4d')).toBe('+B-4d');
  });
  it('writes 同 without a space for two-character piece names', () => {
    const p = pos('4k4/9/4p4/4+S4/9/9/9/9/K8 b - 1');
    expect(ja(p, '5d5c', '5d5c')).toBe('▲同成銀');
  });
});

describe('drops', () => {
  it('adds 打 only when a board piece could also move there', () => {
    const p = pos('4k4/9/9/9/9/9/9/9/K2G5 b G 1');
    expect(ja(p, 'G*5h')).toBe('▲５八金打');
    expect(ja(p, 'G*5e')).toBe('▲５五金');
    expect(en(p, 'G*5h')).toBe('G*5h');
  });
});

describe('Japanese disambiguation (Sente)', () => {
  it('右 / 左 when both golds move up', () => {
    const p = pos('4k4/9/9/9/9/9/9/9/K2G1G3 b - 1'); // golds 6i, 4i
    expect(ja(p, '4i5h')).toBe('▲５八金右');
    expect(ja(p, '6i5h')).toBe('▲５八金左');
    expect(en(p, '4i5h')).toBe('G4i-5h');
    expect(en(p, '6i5h')).toBe('G6i-5h');
  });
  it('直 for the piece moving straight forward', () => {
    const p = pos('4k4/9/9/9/9/9/9/9/K3GG3 b - 1'); // golds 5i, 4i
    expect(ja(p, '5i5h')).toBe('▲５八金直');
    expect(ja(p, '4i5h')).toBe('▲５八金右');
  });
  it('寄 / 上 when the motion alone is unique', () => {
    const p = pos('4k4/9/9/9/9/9/9/3G5/K4G3 b - 1'); // golds 6h, 4i
    expect(ja(p, '6h5h')).toBe('▲５八金寄');
    expect(ja(p, '4i5h')).toBe('▲５八金上');
  });
  it('引 for a backward move', () => {
    const p = pos('4k4/9/9/9/9/9/4G4/9/K4G3 b - 1'); // golds 5g, 4i
    expect(ja(p, '5g5h')).toBe('▲５八金引');
    expect(ja(p, '4i5h')).toBe('▲５八金上');
  });
  it('three golds: 左 / 直 / 右', () => {
    const p = pos('4k4/9/9/9/9/9/9/9/K2GGG3 b - 1'); // golds 6i, 5i, 4i
    expect(ja(p, '6i5h')).toBe('▲５八金左');
    expect(ja(p, '5i5h')).toBe('▲５八金直');
    expect(ja(p, '4i5h')).toBe('▲５八金右');
  });
  it('two dragons on the same rank use 右 / 左', () => {
    const p = pos('4k4/4+R3+R/9/9/9/9/9/9/K8 b - 1'); // dragons 5b, 1b
    expect(ja(p, '1b3b')).toBe('▲３二竜右');
    expect(ja(p, '5b3b')).toBe('▲３二竜左');
    expect(en(p, '1b3b')).toBe('+R1b-3b');
  });
  it('position + motion when neither alone is unique', () => {
    // Silvers 6e, 6g, 4g → 5f. 6e moves back (引, unique). 6g and 6e share a file,
    // so 左 alone is ambiguous for 6g → 左上. 4g is the only one on the right → 右.
    const p = pos('4k4/9/9/9/3S5/9/3S1S3/9/K8 b - 1');
    expect(ja(p, '6e5f')).toBe('▲５六銀引');
    expect(ja(p, '6g5f')).toBe('▲５六銀左上');
    expect(ja(p, '4g5f')).toBe('▲５六銀右');
    // Add silver 4e: now 6e/4e both 引 and 6g/4g both 上 → 左引 / 右引 / 左上 / 右上.
    const q = pos('4k4/9/9/9/3S1S3/9/3S1S3/9/K8 b - 1');
    expect(ja(q, '6e5f')).toBe('▲５六銀左引');
    expect(ja(q, '4e5f')).toBe('▲５六銀右引');
    expect(ja(q, '6g5f')).toBe('▲５六銀左上');
    expect(ja(q, '4g5f')).toBe('▲５六銀右上');
  });
});

describe("Japanese disambiguation (Gote: left/right from Gote's view)", () => {
  it('△５二金右 is the gold on file 6', () => {
    const p = pos('3g1g3/9/9/9/9/9/9/9/K3k4 w - 1'); // golds 6a, 4a
    expect(ja(p, '6a5b')).toBe('△５二金右');
    expect(ja(p, '4a5b')).toBe('△５二金左');
  });
});
