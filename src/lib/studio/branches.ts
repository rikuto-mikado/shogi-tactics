/**
 * Branch structure between lines of one entry (plan §1.5): a line whose `from` points at
 * (line, ply) branches off there. Used for the commentary's "Lines" chips.
 */
import type { StudioLine } from './types.ts';

export interface BranchChoice {
  /** Line id to follow. */
  readonly line: string;
  /** Ply to show after choosing (the branch's first move, or the next move of the same line). */
  readonly ply: number;
  /** true for "continue the current line" (the main choice). */
  readonly main: boolean;
}

/** Lines that start from `lineId` after `ply` moves, and have at least one move. */
export function branchesFrom(lines: readonly StudioLine[], lineId: string, ply: number): StudioLine[] {
  return lines.filter((l) => l.trunk?.position === lineId && l.trunk.ply === ply && l.moves.length > 0);
}

/**
 * Choices for the next move at (line, ply): the line's own next move first (main), then
 * every branch starting here. Branches whose first move equals the line's own next move
 * are dropped (they are the same move).
 */
export function nextChoices(lines: readonly StudioLine[], line: StudioLine, ply: number): BranchChoice[] {
  const out: BranchChoice[] = [];
  const own = line.moves[ply];
  if (own !== undefined) out.push({ line: line.id, ply: ply + 1, main: true });
  for (const b of branchesFrom(lines, line.id, ply)) {
    if (b.moves[0] === own) continue;
    out.push({ line: b.id, ply: 1, main: false });
  }
  return out;
}
