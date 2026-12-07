import { describe, expect, it } from 'vitest';
import type { Game } from '../src/lib/schema.ts';
import { PLAYOFF_ROUNDS } from '../src/config.ts';
import { playoffRun, seasonOver } from '../src/lib/playoffs.ts';
import { welcomeNote } from '../src/lib/welcome.ts';

const rounds = PLAYOFF_ROUNDS[2026]!;
const g = (round: string | null, status: Game['status'], result: Game['result'] = null, playoff = true, date: string | null = null) =>
  ({ id: `${round}-${status}-${date}`, round, status, result, playoff, date }) as Game;
const regular = [g(null, 'final', 'W', false, '2026-10-02'), g(null, 'final', 'L', false, '2026-10-09')];

describe('seasonOver', () => {
  it('true: eliminated in the Area round with nothing scheduled', () => {
    expect(seasonOver([...regular, g('Bi-District', 'final', 'W'), g('Area', 'final', 'L')], rounds)).toBe(true);
  });
  it('true: champion with nothing scheduled', () => {
    const names = ['Bi-District', 'Area', 'Regional Semifinal', 'Regional Final', 'State Semifinal', 'State Championship'];
    expect(seasonOver([...regular, ...names.map((n) => g(n, 'final', 'W'))], rounds)).toBe(true);
  });
  it('false: a game is still scheduled (mid-season or a make-up game after a playoff loss)', () => {
    expect(seasonOver([...regular, g('Bi-District', 'final', 'W'), g('Area', 'scheduled')], rounds)).toBe(false);
    expect(seasonOver([g(null, 'final', 'W', false), g(null, 'scheduled', null, false)], rounds)).toBe(false);
    expect(seasonOver([g('Bi-District', 'final', 'L'), g(null, 'scheduled', null, false)], rounds)).toBe(false);
  });
  it('false: regular season finished but no playoff game recorded yet (playoff status unknown, not over)', () => {
    expect(seasonOver(regular, rounds)).toBe(false);
  });
  it('false: no games at all', () => {
    expect(seasonOver([], rounds)).toBe(false);
  });
  it('false: a season with no configured rounds cannot be judged over', () => {
    expect(seasonOver([g('Area', 'final', 'L')], [])).toBe(false);
  });
});

describe('playoffRun', () => {
  it('lists playoff rounds reached in date order and counts wins', () => {
    const run = playoffRun([...regular, g('Area', 'final', 'L', true, '2026-11-20'), g('Bi-District', 'final', 'W', true, '2026-11-13')]);
    expect(run).toEqual({ rounds: ['Bi-District', 'Area'], wins: 1 });
  });
  it('no playoff games: empty run', () => {
    expect(playoffRun(regular)).toEqual({ rounds: [], wins: 0 });
  });
});

describe('welcomeNote', () => {
  it('in season keeps the game-week note and the original storage key', () => {
    const w = welcomeNote(false, 2026);
    expect(w.storageKey).toBe('wh-welcome-dismissed-v1');
    expect(w.note).toContain('Friday nights');
  });
  it('season over uses the thank-you note with the year from data and a different key', () => {
    const w = welcomeNote(true, 2031);
    expect(w.storageKey).not.toBe('wh-welcome-dismissed-v1');
    expect(w.note.startsWith('Thank you, Eagles.')).toBe(true);
    expect(w.note).toContain('The 2031 season is in the books.');
  });
});
