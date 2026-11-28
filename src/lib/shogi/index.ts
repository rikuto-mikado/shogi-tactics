/**
 * Public API of the shogi rules engine (CLAUDE.md §7.2). Pure TS, zero dependencies.
 */
export * from './types.ts';
export * from './square.ts';
export { parseSfen, toSfen, STARTING_SFEN, pieceToSfen } from './sfen.ts';
export { legalMoves, isLegal, isCheck, isCheckmate, perft, sameMove } from './movegen.ts';
export { applyMove, tryApplyMove, replay, pieceAt } from './position.ts';
export {
  formatMove,
  formatJa,
  formatWestern,
  jaPieceName,
  westernPieceLetter,
  parseUsiMove,
  toUsi,
} from './notation/index.ts';
export type { Locale, FormatOptions } from './notation/index.ts';
export { solveMate, verifyMateLine } from './mate.ts';
export type { MateOptions, MateResult, MateLineProblem, VerifyMateOptions } from './mate.ts';
export { verifyHisshi } from './hisshi.ts';
export type { HisshiOptions, HisshiResult } from './hisshi.ts';
export { sanityProblems, withGoteHandRest, countPieces } from './sanity.ts';
export { describePosition, enPieceName } from './describe.ts';
export { influence } from './influence.ts';
export type { Influence } from './influence.ts';
export { checkTsumero } from './tsumero.ts';
export type { TsumeroResult } from './tsumero.ts';
