/**
 * SFEN parse / serialize (CLAUDE.md §6.4).
 * `<board> <side b|w> <hand or -> <move number>`
 */
import {
  type BaseKind,
  type Color,
  type HandKind,
  type Piece,
  type Position,
  type Result,
  HAND_KINDS,
  emptyHand,
  err,
  isPromotable,
  ok,
} from './types.ts';

export const STARTING_SFEN = 'lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1';

const KIND_LETTERS = 'PLNSGBRK';
const isBaseKind = (s: string): s is BaseKind => s.length === 1 && KIND_LETTERS.includes(s);
const isHandLetter = (s: string): s is HandKind => isBaseKind(s) && s !== 'K';

export function parseSfen(sfen: string): Result<Position> {
  const fields = sfen.trim().split(/\s+/);
  if (fields.length < 3 || fields.length > 4) {
    return err('sfen-format', `Expected 3–4 space-separated fields, got ${fields.length}`);
  }
  const [boardStr = '', turnStr = '', handStr = '', moveStr = '1'] = fields;

  // Board
  const rows = boardStr.split('/');
  if (rows.length !== 9) return err('sfen-board', `Expected 9 ranks, got ${rows.length}`);
  const board: (Piece | null)[] = [];
  for (let r = 0; r < 9; r++) {
    const row = rows[r] ?? '';
    let count = 0;
    let promoted = false;
    for (const ch of row) {
      if (ch === '+') {
        if (promoted) return err('sfen-board', `Double '+' in rank ${r + 1}`);
        promoted = true;
        continue;
      }
      if (/[1-9]/.test(ch)) {
        if (promoted) return err('sfen-board', `'+' before a digit in rank ${r + 1}`);
        const n = Number(ch);
        for (let i = 0; i < n; i++) board.push(null);
        count += n;
        continue;
      }
      const upper = ch.toUpperCase();
      if (!isBaseKind(upper)) return err('sfen-board', `Unknown piece '${ch}' in rank ${r + 1}`);
      if (promoted && !isPromotable(upper)) {
        return err('sfen-board', `'${ch}' cannot be promoted (rank ${r + 1})`);
      }
      board.push({ color: ch === upper ? 'b' : 'w', kind: upper, promoted });
      promoted = false;
      count += 1;
    }
    if (promoted) return err('sfen-board', `Trailing '+' in rank ${r + 1}`);
    if (count !== 9) return err('sfen-board', `Rank ${r + 1} has ${count} squares, expected 9`);
  }

  // Turn
  if (turnStr !== 'b' && turnStr !== 'w') {
    return err('sfen-turn', `Side to move must be 'b' or 'w', got '${turnStr}'`);
  }
  const turn: Color = turnStr;

  // Hands
  const hands = { b: emptyHand(), w: emptyHand() };
  if (handStr !== '-') {
    const re = /(\d*)([A-Za-z])/gy;
    let consumed = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(handStr)) !== null) {
      consumed = re.lastIndex;
      const countStr = m[1] ?? '';
      const letter = m[2] ?? '';
      const upper = letter.toUpperCase();
      if (!isHandLetter(upper)) return err('sfen-hand', `Invalid piece in hand '${letter}'`);
      const n = countStr === '' ? 1 : Number(countStr);
      if (!Number.isInteger(n) || n < 1) return err('sfen-hand', `Invalid count '${countStr}'`);
      const side = letter === upper ? hands.b : hands.w;
      side[upper] += n;
    }
    if (consumed !== handStr.length) return err('sfen-hand', `Malformed hand '${handStr}'`);
  }

  // Move number
  const moveNumber = Number(moveStr);
  if (!Number.isInteger(moveNumber) || moveNumber < 1) {
    return err('sfen-move-number', `Invalid move number '${moveStr}'`);
  }

  return ok({ board, turn, hands, moveNumber });
}

export function pieceToSfen(p: Piece): string {
  const letter = p.color === 'b' ? p.kind : p.kind.toLowerCase();
  return p.promoted ? `+${letter}` : letter;
}

export function handToSfen(pos: Position): string {
  let s = '';
  for (const color of ['b', 'w'] as const) {
    for (const k of HAND_KINDS) {
      const n = pos.hands[color][k];
      if (n === 0) continue;
      const letter = color === 'b' ? k : k.toLowerCase();
      s += n === 1 ? letter : `${n}${letter}`;
    }
  }
  return s === '' ? '-' : s;
}

export function boardToSfen(pos: Position): string {
  const rows: string[] = [];
  for (let r = 0; r < 9; r++) {
    let row = '';
    let empty = 0;
    for (let c = 0; c < 9; c++) {
      const p = pos.board[r * 9 + c];
      if (!p) {
        empty++;
        continue;
      }
      if (empty > 0) row += String(empty);
      empty = 0;
      row += pieceToSfen(p);
    }
    if (empty > 0) row += String(empty);
    rows.push(row);
  }
  return rows.join('/');
}

export function toSfen(pos: Position): string {
  return `${boardToSfen(pos)} ${pos.turn} ${handToSfen(pos)} ${pos.moveNumber}`;
}
