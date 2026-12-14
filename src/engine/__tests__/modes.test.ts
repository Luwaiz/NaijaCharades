import { MODES, MODIFIERS } from '../modes';
import { createMatch, reduce } from '../reducer';
import { canMiss, liveScore, standings, tallies } from '../selectors';
import { modifierFor, turnPoints, turnRules } from '../turn';
import type { Card, CardResult, Difficulty, MatchConfig, MatchState, ModeId, Modifier, Rules } from '../types';

const cards: Card[] = (['easy', 'medium', 'hard'] as const).flatMap((difficulty) =>
  Array.from({ length: 40 }, (_, i) => ({ id: `${difficulty}-${i}`, text: `${difficulty} ${i}`, difficulty })),
);

function start(mode: ModeId, rules: Partial<Rules> = {}, extra: Partial<MatchConfig> = {}, seed = 3): MatchState {
  return createMatch(
    {
      mode,
      players: [
        { id: 'a', name: 'A' },
        { id: 'b', name: 'B' },
      ],
      sides: [
        { id: 'x', name: 'X', colorKey: 'green', playerIds: ['a'] },
        { id: 'y', name: 'Y', colorKey: 'coral', playerIds: ['b'] },
      ],
      packIds: ['p'],
      rules: { turnSeconds: 60, end: { kind: 'rounds', rounds: 5 }, missLimit: null, ...rules },
      ...extra,
    },
    cards,
    { id: 'm', seed, now: 0 },
  );
}

/** Plays one turn with `correct` right answers and returns the state afterwards. */
function turn(state: MatchState, correct = 0): MatchState {
  let s = reduce(state, { type: 'START_TURN', now: 0 });
  for (let i = 0; i < correct; i++) s = reduce(s, { type: 'MARK', outcome: 'correct', now: (i + 1) * 1000 });
  s = reduce(s, { type: 'TIME_UP', now: 90_000_000 });
  return reduce(reduce(s, { type: 'CONFIRM_TURN' }), { type: 'NEXT_TURN' });
}

/** Skips forward to the first round with the wanted Party twist. */
function roundWith(modifier: Modifier, rules?: Partial<Rules>): MatchState {
  let s = start('party', rules);
  while (modifierFor(s) !== modifier) s = turn(turn(s));
  return s;
}

const result = (outcome: 'correct' | 'missed'): CardResult => ({ cardId: 'c', text: 'c', outcome });

test('every mode explains itself and declares how it is played', () => {
  expect(Object.keys(MODES)).toHaveLength(7);
  for (const mode of Object.values(MODES)) expect(mode.howItWorks.length).toBeGreaterThan(2);
  expect(MODES.everyone).toMatchObject({ holder: 'actor', sides: 'players' });
  expect(MODES.quick.steps).toEqual([]);
});

test('scoring is one point per correct word, changed only by a twist', () => {
  const five = [...Array(5).fill(result('correct')), result('missed')];
  expect(turnPoints(five)).toBe(5);
  expect(turnPoints(five, 'speed')).toBe(5);
  expect(turnPoints(five, 'double')).toBe(10);
  expect(turnPoints(five, 'bonus')).toBe(8);
  expect(turnPoints(five.slice(1), 'bonus')).toBe(4);
});

test('only Party Mode has twists', () => {
  for (const id of Object.keys(MODES) as ModeId[]) {
    if (id !== 'party') expect(modifierFor(start(id))).toBeNull();
  }
});

test('all five twists appear once, and both sides share a round\'s twist', () => {
  let s = start('party');
  const seen: Modifier[] = [];
  for (let round = 0; round < 5; round++) {
    const mine = modifierFor(s)!;
    s = turn(s);
    expect(modifierFor(s)).toBe(mine);
    seen.push(mine);
    s = turn(s);
  }
  expect(seen.sort()).toEqual(Object.keys(MODIFIERS).sort());
});

test('double points count while playing and in the final tally', () => {
  const ready = roundWith('double', { end: { kind: 'rounds', rounds: 7 } });
  const before = tallies(ready).x!.points;
  let s = reduce(ready, { type: 'START_TURN', now: 0 });
  s = reduce(s, { type: 'MARK', outcome: 'correct', now: 1000 });
  expect(liveScore(s)).toBe(before + 2);
  expect(tallies(turn(ready, 3)).x).toMatchObject({ points: before + 6 });
});

test('no skipping blocks the skip but time still runs out', () => {
  let s = reduce(roundWith('no-skip'), { type: 'START_TURN', now: 0 });
  expect(canMiss(s)).toBe(false);
  expect(reduce(s, { type: 'MARK', outcome: 'missed', now: 1000 })).toBe(s);
  s = reduce(s, { type: 'TIME_UP', now: 60_000 });
  expect(s.phase.name).toBe('review');
});

test('a speed round halves the clock', () => {
  const s = reduce(roundWith('speed', { turnSeconds: 90 }), { type: 'START_TURN', now: 1000 });
  expect(s.phase).toMatchObject({ endsAt: 46_000 });
});

test('a hard round deals only hard cards', () => {
  let s = reduce(roundWith('hard'), { type: 'START_TURN', now: 0 });
  for (let i = 0; i < 6; i++) {
    expect(s.deck[s.cursor]!.difficulty).toBe('hard');
    s = reduce(s, { type: 'MARK', outcome: 'correct', now: (i + 1) * 1000 });
  }
});

test.each<[number, Difficulty[]]>([
  [3, ['easy', 'medium', 'hard']],
  [6, ['easy', 'easy', 'medium', 'medium', 'hard', 'hard']],
])('Difficulty Challenge over %i rounds gets harder', (rounds, expected) => {
  let s = start('difficulty', { end: { kind: 'rounds', rounds } });
  for (const level of expected) {
    for (const side of ['x', 'y']) {
      expect([side, turnRules(s).difficulty]).toEqual([side, level]);
      const playing = reduce(s, { type: 'START_TURN', now: 0 });
      expect(playing.deck[playing.cursor]!.difficulty).toBe(level);
      s = turn(s, side === 'x' ? 2 : 1);
    }
  }
  expect(s.phase.name).toBe('finished');
  expect(new Set(s.deck.map((c) => c.id)).size).toBe(cards.length);
});

test('Difficulty Challenge carries on with other levels if one runs out', () => {
  const only = start('difficulty', {}, { difficulties: ['hard'] });
  const s = reduce(only, { type: 'START_TURN', now: 0 });
  expect(s.deck[s.cursor]!.difficulty).toBe('hard');
});

test('a Custom Game deals only the chosen levels', () => {
  const s = start('custom', {}, { difficulties: ['easy', 'hard'] });
  expect(new Set(s.deck.map((c) => c.difficulty))).toEqual(new Set(['easy', 'hard']));
});

test('points, not correct answers, decide the winner', () => {
  // X answers more words, but Y does it in a double-points round.
  const base = start('classic');
  const record = (sideId: string, correct: number, modifier?: Modifier) => ({
    turnIndex: 0,
    sideId,
    holderId: 'a',
    results: Array(correct).fill(result('correct')),
    modifier,
  });
  const table = standings({ config: base.config, turns: [record('x', 5), record('y', 3, 'double')] });
  expect(table.map((r) => [r.side.id, r.correct, r.points])).toEqual([
    ['y', 3, 6],
    ['x', 5, 5],
  ]);
});
