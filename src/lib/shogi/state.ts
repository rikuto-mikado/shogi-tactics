/**
 * Internal mutable engine state with make/unmake (CLAUDE.md §7.1: mutable internally
 * where speed matters, immutable public API). Not exported from the package index.
 *
 * Piece codes: |code| = 1 P, 2 L, 3 N, 4 S, 5 G, 6 B, 7 R, 8 K,
 *              9 +P, 10 +L, 11 +N, 12 +S, 14 +B, 15 +R. Sente > 0, Gote < 0, empty = 0.
 * Internal colors: 0 = Sente ('b'), 1 = Gote ('w').
 */
import { colOf, rowOf } from './square.ts';
import {
  type BaseKind,
  type Color,
  type HandKind,
  type Move,
  type Piece,
  type Position,
  type Square,
  HAND_KINDS,
  emptyHand,
} from './types.ts';

export type Side = 0 | 1;

export const P = 1;
export const L = 2;
export const N = 3;
export const S = 4;
export const G = 5;
export const B = 6;
export const R = 7;
export const K = 8;
export const PROMOTE = 8;

const LETTERS: readonly BaseKind[] = ['P', 'L', 'N', 'S', 'G', 'B', 'R', 'K'];

export const baseType = (t: number): number => (t > PROMOTE ? t - PROMOTE : t);
export const isPromotedType = (t: number): boolean => t > PROMOTE;
export const canPromoteType = (t: number): boolean => t >= 1 && t <= 7 && t !== G;

export function letterToType(k: BaseKind): number {
  return LETTERS.indexOf(k) + 1;
}
export function typeToLetter(t: number): BaseKind {
  return LETTERS[baseType(t) - 1] ?? 'K';
}

export const sideOf = (c: Color): Side => (c === 'b' ? 0 : 1);
export const colorOfSide = (s: Side): Color => (s === 0 ? 'b' : 'w');
const sign = (s: Side): number => (s === 0 ? 1 : -1);

// ---------------------------------------------------------------------------
// Direction tables. d: 0 up, 1 up-right, 2 right, 3 down-right, 4 down,
// 5 down-left, 6 left, 7 up-left — from Sente's view (up = towards rank 1,
// right = towards file 1).
const DC = [0, 1, 1, 1, 0, -1, -1, -1] as const;
const DR = [-1, -1, 0, 1, 1, 1, 0, -1] as const;

/** NB[sq * 8 + d] = neighbour square or -1. */
const NB = new Int16Array(81 * 8);
for (let sq = 0; sq < 81; sq++) {
  for (let d = 0; d < 8; d++) {
    const c = colOf(sq) + (DC[d] ?? 0);
    const r = rowOf(sq) + (DR[d] ?? 0);
    NB[sq * 8 + d] = c >= 0 && c < 9 && r >= 0 && r < 9 ? r * 9 + c : -1;
  }
}
export const neighbour = (sq: number, d: number): number => NB[sq * 8 + d] ?? -1;

const bit = (...ds: number[]): number => ds.reduce((m, d) => m | (1 << d), 0);
const GOLD_MASK = bit(0, 1, 7, 2, 6, 4);

/** Step directions for Sente, indexed by type. */
const STEP_B = new Uint8Array(16);
STEP_B[P] = bit(0);
STEP_B[S] = bit(0, 1, 7, 3, 5);
STEP_B[G] = GOLD_MASK;
STEP_B[K] = 0xff;
STEP_B[P + PROMOTE] = GOLD_MASK;
STEP_B[L + PROMOTE] = GOLD_MASK;
STEP_B[N + PROMOTE] = GOLD_MASK;
STEP_B[S + PROMOTE] = GOLD_MASK;
STEP_B[B + PROMOTE] = bit(0, 2, 4, 6);
STEP_B[R + PROMOTE] = bit(1, 3, 5, 7);

/** Sliding directions for Sente, indexed by type. */
const SLIDE_B = new Uint8Array(16);
SLIDE_B[L] = bit(0);
SLIDE_B[B] = bit(1, 3, 5, 7);
SLIDE_B[R] = bit(0, 2, 4, 6);
SLIDE_B[B + PROMOTE] = bit(1, 3, 5, 7);
SLIDE_B[R + PROMOTE] = bit(0, 2, 4, 6);

const rotate = (m: number): number => ((m << 4) | (m >>> 4)) & 0xff;
const STEP: readonly [Uint8Array, Uint8Array] = [STEP_B, STEP_B.map(rotate)];
const SLIDE: readonly [Uint8Array, Uint8Array] = [SLIDE_B, SLIDE_B.map(rotate)];
/** Directions in which a piece attacks an adjacent square (steps ∪ slides). */
const ADJ: readonly [Uint8Array, Uint8Array] = [
  STEP_B.map((m, i) => m | (SLIDE_B[i] ?? 0)),
  STEP_B.map((m, i) => rotate(m | (SLIDE_B[i] ?? 0))),
];

/** Knight targets for each side: KNIGHT[side][sq] = list of squares. */
const KNIGHT: readonly [number[][], number[][]] = [[], []];
for (const side of [0, 1] as const) {
  const fwd = side === 0 ? -1 : 1;
  for (let sq = 0; sq < 81; sq++) {
    const out: number[] = [];
    for (const dc of [-1, 1]) {
      const c = colOf(sq) + dc;
      const r = rowOf(sq) + 2 * fwd;
      if (c >= 0 && c < 9 && r >= 0 && r < 9) out.push(r * 9 + c);
    }
    KNIGHT[side].push(out);
  }
}

/** Row is inside `side`'s promotion zone (the far three ranks). */
export const inZone = (side: Side, sq: number): boolean => (side === 0 ? sq < 27 : sq >= 54);

/** A piece of type t (unpromoted) on `sq` would have no legal moves. */
export function isDeadSquare(side: Side, t: number, sq: number): boolean {
  const row = rowOf(sq);
  const rel = side === 0 ? row : 8 - row; // 0 = last rank for this side
  if (t === P || t === L) return rel === 0;
  if (t === N) return rel <= 1;
  return false;
}

// ---------------------------------------------------------------------------
// Zobrist hashing (two 32-bit lanes → 53-bit integer key), deterministic PRNG.
let seed = 0x9e3779b9;
const rand32 = (): number => {
  seed ^= seed << 13;
  seed ^= seed >>> 17;
  seed ^= seed << 5;
  return seed >>> 0;
};
const ZB_HI = new Uint32Array(81 * 32).map(rand32);
const ZB_LO = new Uint32Array(81 * 32).map(rand32);
const ZH_HI = new Uint32Array(2 * 8 * 20).map(rand32);
const ZH_LO = new Uint32Array(2 * 8 * 20).map(rand32);
const ZT_HI = rand32();
const ZT_LO = rand32();
const zbIdx = (sq: number, code: number): number => sq * 32 + code + 16;
const zhIdx = (side: Side, t: number, n: number): number => side * 160 + t * 20 + Math.min(n, 19);

// ---------------------------------------------------------------------------

interface Undo {
  captured: number;
}

export class State {
  board = new Int8Array(81);
  /** hands[side][type 1..7] */
  hands: [Int8Array, Int8Array] = [new Int8Array(8), new Int8Array(8)];
  turn: Side = 0;
  king: [number, number] = [-1, -1];
  moveNumber = 1;
  hashHi = 0;
  hashLo = 0;
  private undo: Undo[] = [];

  static fromPosition(pos: Position): State {
    const st = new State();
    for (let sq = 0; sq < 81; sq++) {
      const p = pos.board[sq];
      if (!p) continue;
      const t = letterToType(p.kind) + (p.promoted ? PROMOTE : 0);
      const side = sideOf(p.color);
      st.board[sq] = t * sign(side);
      if (t === K) st.king[side] = sq;
    }
    for (const side of [0, 1] as const) {
      const h = pos.hands[colorOfSide(side)];
      for (const k of HAND_KINDS) st.hands[side][letterToType(k)] = h[k];
    }
    st.turn = sideOf(pos.turn);
    st.moveNumber = pos.moveNumber;
    st.rehash();
    return st;
  }

  toPosition(): Position {
    const board: (Piece | null)[] = [];
    for (let sq = 0; sq < 81; sq++) {
      const c = this.board[sq] ?? 0;
      if (c === 0) {
        board.push(null);
        continue;
      }
      const t = Math.abs(c);
      board.push({ color: c > 0 ? 'b' : 'w', kind: typeToLetter(t), promoted: isPromotedType(t) });
    }
    const hands = { b: emptyHand(), w: emptyHand() };
    for (const side of [0, 1] as const) {
      const h = side === 0 ? hands.b : hands.w;
      for (const k of HAND_KINDS) h[k] = this.hands[side][letterToType(k)] ?? 0;
    }
    return { board, turn: colorOfSide(this.turn), hands, moveNumber: this.moveNumber };
  }

  rehash(): void {
    let hi = 0;
    let lo = 0;
    for (let sq = 0; sq < 81; sq++) {
      const c = this.board[sq] ?? 0;
      if (c !== 0) {
        hi ^= ZB_HI[zbIdx(sq, c)] ?? 0;
        lo ^= ZB_LO[zbIdx(sq, c)] ?? 0;
      }
    }
    for (const side of [0, 1] as const) {
      for (let t = 1; t <= 7; t++) {
        const n = this.hands[side][t] ?? 0;
        hi ^= ZH_HI[zhIdx(side, t, n)] ?? 0;
        lo ^= ZH_LO[zhIdx(side, t, n)] ?? 0;
      }
    }
    if (this.turn === 1) {
      hi ^= ZT_HI;
      lo ^= ZT_LO;
    }
    this.hashHi = hi >>> 0;
    this.hashLo = lo >>> 0;
  }

  key(): number {
    return (this.hashHi >>> 0) * 2097152 + (this.hashLo & 0x1fffff);
  }

  private xorSquare(sq: number, code: number): void {
    this.hashHi ^= ZB_HI[zbIdx(sq, code)] ?? 0;
    this.hashLo ^= ZB_LO[zbIdx(sq, code)] ?? 0;
  }

  private setHand(side: Side, t: number, n: number): void {
    const old = this.hands[side][t] ?? 0;
    this.hashHi ^= (ZH_HI[zhIdx(side, t, old)] ?? 0) ^ (ZH_HI[zhIdx(side, t, n)] ?? 0);
    this.hashLo ^= (ZH_LO[zhIdx(side, t, old)] ?? 0) ^ (ZH_LO[zhIdx(side, t, n)] ?? 0);
    this.hands[side][t] = n;
  }

  at(sq: number): number {
    return this.board[sq] ?? 0;
  }

  // -------------------------------------------------------------------------
  /** Is `sq` attacked by any piece of `by`? */
  attacked(sq: number, by: Side): boolean {
    const sg = sign(by);
    const adj = ADJ[by];
    const slide = SLIDE[by];
    for (let d = 0; d < 8; d++) {
      let s = NB[sq * 8 + d] ?? -1;
      if (s < 0) continue;
      const od = (d + 4) & 7;
      let c = this.board[s] ?? 0;
      if (c !== 0) {
        if (c * sg > 0 && ((adj[Math.abs(c)] ?? 0) >> od) & 1) return true;
        continue;
      }
      s = NB[s * 8 + d] ?? -1;
      while (s >= 0) {
        c = this.board[s] ?? 0;
        if (c !== 0) {
          if (c * sg > 0 && ((slide[Math.abs(c)] ?? 0) >> od) & 1) return true;
          break;
        }
        s = NB[s * 8 + d] ?? -1;
      }
    }
    // Knights of `by` that jump onto sq sit where the *other* side's knight would jump to.
    const sources = KNIGHT[by === 0 ? 1 : 0][sq] ?? [];
    for (const s of sources) if ((this.board[s] ?? 0) === N * sg) return true;
    return false;
  }

  inCheck(side: Side = this.turn): boolean {
    const k = this.king[side];
    return k >= 0 && this.attacked(k, side === 0 ? 1 : 0);
  }

  // -------------------------------------------------------------------------
  private pushBoardMoves(out: Move[], from: number, to: number, t: number): void {
    const side = this.turn;
    if (canPromoteType(t)) {
      const canPromote = inZone(side, from) || inZone(side, to);
      if (canPromote) out.push({ type: 'move', from, to, promote: true });
      if (!isDeadSquare(side, t, to)) out.push({ type: 'move', from, to, promote: false });
    } else {
      out.push({ type: 'move', from, to, promote: false });
    }
  }

  /** Pseudo-legal moves (may leave own king in check; uchifuzume not filtered). */
  pseudoMoves(out: Move[], withDrops = true): Move[] {
    const side = this.turn;
    const sg = sign(side);
    const step = STEP[side];
    const slide = SLIDE[side];
    for (let from = 0; from < 81; from++) {
      const c = this.board[from] ?? 0;
      if (c * sg <= 0) continue;
      const t = Math.abs(c);
      const sm = step[t] ?? 0;
      const lm = slide[t] ?? 0;
      for (let d = 0; d < 8; d++) {
        if ((sm >> d) & 1) {
          const to = NB[from * 8 + d] ?? -1;
          if (to >= 0 && (this.board[to] ?? 0) * sg <= 0) this.pushBoardMoves(out, from, to, t);
        }
        if ((lm >> d) & 1) {
          let to = NB[from * 8 + d] ?? -1;
          while (to >= 0) {
            const tc = this.board[to] ?? 0;
            if (tc * sg > 0) break;
            this.pushBoardMoves(out, from, to, t);
            if (tc !== 0) break;
            to = NB[to * 8 + d] ?? -1;
          }
        }
      }
      if (t === N) {
        for (const to of KNIGHT[side][from] ?? []) {
          if ((this.board[to] ?? 0) * sg <= 0) this.pushBoardMoves(out, from, to, t);
        }
      }
    }
    if (withDrops) this.pseudoDrops(out);
    return out;
  }

  private pseudoDrops(out: Move[]): void {
    const side = this.turn;
    const hand = this.hands[side];
    let any = false;
    for (let t = 1; t <= 7; t++) if ((hand[t] ?? 0) > 0) any = true;
    if (!any) return;
    let pawnCols = 0;
    if ((hand[P] ?? 0) > 0) {
      const own = P * sign(side);
      for (let sq = 0; sq < 81; sq++) if ((this.board[sq] ?? 0) === own) pawnCols |= 1 << colOf(sq);
    }
    for (let t = 1; t <= 7; t++) {
      if ((hand[t] ?? 0) === 0) continue;
      const piece = typeToLetter(t);
      if (piece === 'K') continue;
      for (let to = 0; to < 81; to++) {
        if ((this.board[to] ?? 0) !== 0) continue;
        if (isDeadSquare(side, t, to)) continue;
        if (t === P && (pawnCols >> colOf(to)) & 1) continue;
        out.push({ type: 'drop', piece, to });
      }
    }
  }

  /**
   * Squares the piece on `from` attacks (controls), including squares occupied by
   * friendly pieces (i.e. what it protects). Sliders stop at the first piece.
   */
  attackTargets(from: number): number[] {
    const c = this.board[from] ?? 0;
    if (c === 0) return [];
    const side: Side = c > 0 ? 0 : 1;
    const t = Math.abs(c);
    const sm = STEP[side][t] ?? 0;
    const lm = SLIDE[side][t] ?? 0;
    const out: number[] = [];
    for (let d = 0; d < 8; d++) {
      if ((sm >> d) & 1) {
        const to = NB[from * 8 + d] ?? -1;
        if (to >= 0) out.push(to);
      }
      if ((lm >> d) & 1) {
        let to = NB[from * 8 + d] ?? -1;
        while (to >= 0) {
          out.push(to);
          if ((this.board[to] ?? 0) !== 0) break;
          to = NB[to * 8 + d] ?? -1;
        }
      }
    }
    if (t === N) out.push(...(KNIGHT[side][from] ?? []));
    return out;
  }

  // -------------------------------------------------------------------------
  make(m: Move): void {
    const side = this.turn;
    const sg = sign(side);
    if (m.type === 'drop') {
      const t = letterToType(m.piece);
      this.setHand(side, t, (this.hands[side][t] ?? 0) - 1);
      this.board[m.to] = t * sg;
      this.xorSquare(m.to, t * sg);
      this.undo.push({ captured: 0 });
    } else {
      const c = this.board[m.from] ?? 0;
      const captured = this.board[m.to] ?? 0;
      const t = Math.abs(c);
      const nt = m.promote ? t + PROMOTE : t;
      if (captured !== 0) {
        this.xorSquare(m.to, captured);
        const ct = baseType(Math.abs(captured));
        this.setHand(side, ct, (this.hands[side][ct] ?? 0) + 1);
      }
      this.xorSquare(m.from, c);
      this.board[m.from] = 0;
      this.board[m.to] = nt * sg;
      this.xorSquare(m.to, nt * sg);
      if (t === K) this.king[side] = m.to;
      this.undo.push({ captured });
    }
    this.turn = side === 0 ? 1 : 0;
    this.hashHi ^= ZT_HI;
    this.hashLo ^= ZT_LO;
    this.moveNumber++;
  }

  unmake(m: Move): void {
    const u = this.undo.pop();
    if (!u) throw new Error('unmake without make');
    this.turn = this.turn === 0 ? 1 : 0;
    this.hashHi ^= ZT_HI;
    this.hashLo ^= ZT_LO;
    this.moveNumber--;
    const side = this.turn;
    const sg = sign(side);
    if (m.type === 'drop') {
      const t = letterToType(m.piece);
      this.xorSquare(m.to, t * sg);
      this.board[m.to] = 0;
      this.setHand(side, t, (this.hands[side][t] ?? 0) + 1);
    } else {
      const moved = this.board[m.to] ?? 0;
      const nt = Math.abs(moved);
      const t = m.promote ? nt - PROMOTE : nt;
      this.xorSquare(m.to, moved);
      this.board[m.to] = u.captured;
      if (u.captured !== 0) {
        this.xorSquare(m.to, u.captured);
        const ct = baseType(Math.abs(u.captured));
        this.setHand(side, ct, (this.hands[side][ct] ?? 0) - 1);
      }
      this.board[m.from] = t * sg;
      this.xorSquare(m.from, t * sg);
      if (t === K) this.king[side] = m.from;
    }
    this.hashHi >>>= 0;
    this.hashLo >>>= 0;
  }

  // -------------------------------------------------------------------------
  /**
   * Full legality test of a pseudo-legal move: no self-check, and a pawn drop
   * may not give checkmate (uchifuzume).
   */
  isLegalPseudo(m: Move): boolean {
    const side = this.turn;
    const opp: Side = side === 0 ? 1 : 0;
    this.make(m);
    let legal = !this.inCheck(side);
    if (legal && m.type === 'drop' && m.piece === 'P') {
      const front = NB[m.to * 8 + (side === 0 ? 0 : 4)] ?? -1;
      if (front >= 0 && front === this.king[opp] && !this.hasLegalMove(false)) legal = false;
    }
    this.unmake(m);
    return legal;
  }

  /**
   * Does the side to move have at least one legal move?
   * `withDrops = false` is used by the uchifuzume test: a drop can never answer
   * a check given by an adjacent pawn, so only board moves matter there.
   */
  hasLegalMove(withDrops = true): boolean {
    const moves = this.pseudoMoves([], withDrops);
    const side = this.turn;
    for (const m of moves) {
      // Pawn drops here cannot themselves be uchifuzume-relevant for the opponent's
      // test; but for completeness use the full test when drops are included.
      if (withDrops) {
        if (this.isLegalPseudo(m)) return true;
      } else {
        this.make(m);
        const ok = !this.inCheck(side);
        this.unmake(m);
        if (ok) return true;
      }
    }
    return false;
  }

  legalMoves(): Move[] {
    return this.pseudoMoves([]).filter((m) => this.isLegalPseudo(m));
  }

  /** Does making `m` (assumed legal) give check to the opponent? */
  givesCheck(m: Move): boolean {
    const opp: Side = this.turn === 0 ? 1 : 0;
    this.make(m);
    const chk = this.inCheck(opp);
    this.unmake(m);
    return chk;
  }
}

/** Helper for callers that need HandKind from an internal type. */
export function typeToHandKind(t: number): HandKind | null {
  const l = typeToLetter(baseType(t));
  return l === 'K' ? null : l;
}

export type { Square };
