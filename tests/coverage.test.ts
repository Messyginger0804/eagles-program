import { describe, expect, it } from 'vitest';
import type { Game, Player, Roster, SeasonStats } from '../src/lib/schema.ts';
import { categoryCoverage, coverageLabel } from '../src/lib/season.ts';
import { seniorHighlight } from '../src/lib/format.ts';

const game = (status: Game['status'], cats: Record<string, number>): Game =>
  ({ id: Math.random().toString(), status, playerStats: { categories: Object.entries(cats).map(([key, n]) => ({ key, label: key, columns: [], rows: Array.from({ length: n }, () => ({})) })) } }) as unknown as Game;
const noStats = { status: 'final', playerStats: null } as unknown as Game;

describe('categoryCoverage', () => {
  it('counts final games with at least one row per category against games played', () => {
    const c = categoryCoverage([game('final', { tackles: 3, passing: 1 }), game('final', { tackles: 2 }), game('final', { tackles: 1, passing: 0 }), game('scheduled', { tackles: 5 })]);
    expect(c['tackles']).toEqual({ recorded: 3, played: 3 });
    expect(c['passing']).toEqual({ recorded: 1, played: 3 });
  });
  it('games with no player stats still count as played', () => {
    expect(categoryCoverage([noStats, game('final', { passing: 2 })])['passing']).toEqual({ recorded: 1, played: 2 });
  });
  it('no games: empty', () => expect(categoryCoverage([])).toEqual({}));
});

describe('coverageLabel', () => {
  it('complete or unknown category: null', () => {
    expect(coverageLabel({ recorded: 12, played: 12 })).toBeNull();
    expect(coverageLabel(undefined)).toBeNull();
  });
  it('partial: "N of M games recorded"', () => {
    expect(coverageLabel({ recorded: 1, played: 12 })).toBe('1 of 12 games recorded');
  });
});

const p = (n: string): Player => ({ number: n, firstName: 'A', lastName: 'Todd', careerId: 'c' + n, grade: 12, positions: ['QB'] }) as unknown as Player;
const roster = { players: [p('15')] } as unknown as Roster;
const row = (stats: Record<string, number>) => ({ number: '15', nameAbbrev: 'A. Todd (Sr)', stats });
const season = (cats: Record<string, Record<string, number>>): SeasonStats =>
  ({ categories: Object.entries(cats).map(([key, stats]) => ({ key, label: key, columns: Object.keys(stats).map((k) => ({ key: k, label: k })), rows: [row(stats)] })) }) as unknown as SeasonStats;

describe('seniorHighlight', () => {
  it('full coverage: season wording', () => {
    expect(seniorHighlight(roster, season({ tackles: { totTckls: 40 } }), p('15'), { tackles: { recorded: 12, played: 12 } })).toBe('40 total tackles this season');
  });
  it('prefers a fully covered category over an earlier partial one', () => {
    const cov = { rushing: { recorded: 1, played: 12 }, tackles: { recorded: 12, played: 12 } };
    expect(seniorHighlight(roster, season({ rushing: { yds: 21 }, tackles: { totTckls: 4 } }), p('15'), cov)).toBe('4 total tackles this season');
  });
  it('only a partial category: says how many games are recorded, never "this season"', () => {
    const out = seniorHighlight(roster, season({ passing: { yds: 192 } }), p('15'), { passing: { recorded: 1, played: 12 } });
    expect(out).toBe('192 passing yards in 1 recorded game');
  });
  it('near complete (missing at most 2): short label', () => {
    const out = seniorHighlight(roster, season({ defensive: { int: 3 } }), p('15'), { defensive: { recorded: 11, played: 12 } });
    expect(out).toBe('3 interceptions this season (11 of 12 games recorded)');
  });
  it('no non-zero stat: null', () => {
    expect(seniorHighlight(roster, season({ tackles: { totTckls: 0 } }), p('15'), {})).toBeNull();
  });
});

describe('seniorHighlight QB tie-break', () => {
  const withPos = (pos: string[]): Player => ({ ...p('15'), positions: pos }) as Player;
  const cats = season({ rushing: { yds: 21 }, passing: { yds: 192 } });
  const both1 = { rushing: { recorded: 1, played: 12 }, passing: { recorded: 1, played: 12 } };
  it('a QB with passing and rushing tied in 1 recorded game gets the passing line', () => {
    const qb = withPos(['QB']);
    expect(seniorHighlight({ players: [qb] } as unknown as Roster, cats, qb, both1)).toBe('192 passing yards in 1 recorded game');
  });
  it('a non-QB with the same two categories gets the HIGHLIGHTS order (rushing first)', () => {
    const rb = withPos(['RB']);
    expect(seniorHighlight({ players: [rb] } as unknown as Roster, cats, rb, both1)).toBe('21 rushing yards in 1 recorded game');
  });
  it('a QB with a fully covered category still gets the fully covered one', () => {
    const qb = withPos(['QB']);
    const s = season({ passing: { yds: 192 }, tackles: { totTckls: 4 } });
    const cov = { passing: { recorded: 1, played: 12 }, tackles: { recorded: 12, played: 12 } };
    expect(seniorHighlight({ players: [qb] } as unknown as Roster, s, qb, cov)).toBe('4 total tackles this season');
  });
});
