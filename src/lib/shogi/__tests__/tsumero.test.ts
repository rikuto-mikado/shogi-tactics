import { describe, expect, it } from 'vitest';
import { checkTsumero } from '../tsumero.ts';
import { pos } from './helpers.ts';

const OPTS = { maxPlies: 7, nodeLimit: 500_000 };

describe('checkTsumero', () => {
  it('detects a mate threat after a pass (Head Gold threat)', () => {
    expect(checkTsumero(pos('4k4/9/4P4/9/9/9/9/9/9 w G 1'), OPTS)).toEqual({ status: 'tsumero', plies: 1 });
  });
  it('reports no threat when the gold would be unsupported', () => {
    expect(checkTsumero(pos('4k4/9/9/9/9/9/9/9/9 w G 1'), OPTS).status).toBe('not-tsumero');
  });
  it('refuses to pass while in check', () => {
    expect(checkTsumero(pos('4k4/4G4/4P4/9/9/9/9/9/9 w - 1'), OPTS).status).toBe('in-check');
  });
});
