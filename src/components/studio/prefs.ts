/** Board display preferences, shared with the legacy viewer (same storage key). */
import type { CoordStyle, PieceStyle } from '../board/types.ts';

const PREFS_KEY = 'shogi-tactics:board-prefs';
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

export function readPrefs(): { coordStyle?: CoordStyle; pieceStyle?: PieceStyle } {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return {};
    const v: unknown = JSON.parse(raw);
    if (!isRecord(v)) return {};
    const out: { coordStyle?: CoordStyle; pieceStyle?: PieceStyle } = {};
    if (v['coordStyle'] === 'ja' || v['coordStyle'] === 'en') out.coordStyle = v['coordStyle'];
    if (v['pieceStyle'] === 'kanji' || v['pieceStyle'] === 'kanji-en' || v['pieceStyle'] === 'letter')
      out.pieceStyle = v['pieceStyle'];
    return out;
  } catch {
    return {};
  }
}

export function writePrefs(p: { coordStyle: CoordStyle; pieceStyle: PieceStyle }): void {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(p));
  } catch {
    /* storage unavailable */
  }
}
