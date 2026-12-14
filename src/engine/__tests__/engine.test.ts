import { lastAliveAt, MAX_TICK_GAP_MS } from '../clock';
import { createMatch, MARK_COOLDOWN_MS, reduce, uniqueCards } from '../reducer';
import { nextRandom, shuffle } from '../rng';
import { cardsNeeded, configProblem } from '../rules';
import { currentHolderId, currentSide, liveScore, outOfCards, roundNumber, tallies, verdict } from '../selectors';
import { detectTilt, initialTilt } from '../tilt';
import type { Card, Command, MatchConfig, MatchState, Outcome, Rules } from '../types';

const makeCards = (n: number): Card[] =>
  Array.from({ length: n }, (_, i) => ({ id: `c${i}`, text: `Card ${i}`, difficulty: 'easy' }));

function config(rules: Partial<Rules> = {}, sideCount = 2): MatchConfig {
  // The first side has two players, to exercise rotation within a team.
  const sides = Array.from({ length: sideCount }, (_, i) => ({
    id: `s${i}`,
    name: `Side ${i}`,
    colorKey: 'green' as const,
    playerIds: i === 0 ? ['p0a', 'p0b'] : [`p${i}`],
  }));
  return {
    mode: 'classic',
    players: sides.flatMap((s) => s.playerIds.map((id) => ({ id, name: id }))),
    sides,
    packIds: ['p'],
    rules: { turnSeconds: 60, end: { kind: 'rounds', rounds: 1 }, missLimit: null, ...rules },
  };
}

function start(opts: { rules?: Partial<Rules>; sides?: number; cards?: number; seenIds?: string[]; seed?: number } = {}) {
  return createMatch(config(opts.rules, opts.sides), makeCards(opts.cards ?? 40), {
    id: 'm',
    seed: opts.seed ?? 7,
    now: 0,
    seenIds: opts.seenIds,
  });
}

const begin = (state: MatchState, now = 0) => reduce(state, { type: 'START_TURN', now });

/** Marks cards far enough apart that the cooldown never applies. */
function mark(state: MatchState, outcomes: Outcome[]): MatchState {
  return outcomes.reduce((s, outcome, i) => reduce(s, { type: 'MARK', outcome, now: (i + 1) * 1000 }), state);
}

function finishTurn(state: MatchState): MatchState {
  let s = reduce(state, { type: 'TIME_UP', now: 60_000 });
  s = reduce(s, { type: 'CONFIRM_TURN' });
  return reduce(s, { type: 'NEXT_TURN' });
}

const turn = (state: MatchState, outcomes: Outcome[]) => finishTurn(mark(begin(state), outcomes));
const correct = (n: number) => Array<Outcome>(n).fill('correct');

describe('setup', () => {
  test('rejects setups that cannot be played', () => {
    expect(configProblem(config())).toBeNull();
    expect(configProblem(config({}, 1))).toMatch(/two sides/);
    expect(configProblem(config({ end: { kind: 'rounds', rounds: 0 } }))).toMatch(/at least 1/);
    const empty = config();
    empty.sides[1]!.playerIds = [];
    expect(configProblem(empty)).toMatch(/player/);
    expect(() => createMatch(config(), [], { id: 'm', seed: 1, now: 0 })).toThrow(/card/);
  });

  test('a word found in two packs is dealt once', () => {
    const cards: Card[] = [
      { id: 'a', text: 'Suya', difficulty: 'easy' },
      { id: 'b', text: '  suya ', difficulty: 'easy' },
      { id: 'c', text: 'Akara', difficulty: 'easy' },
      { id: 'd', text: '   ', difficulty: 'easy' },
    ];
    expect(uniqueCards(cards).map((c) => c.text.trim().toLowerCase())).toEqual(['suya', 'akara']);
  });

  test('selection is random but repeatable from its seed', () => {
    const order = (seed: number) => start({ seed }).deck.map((c) => c.id);
    expect(order(1)).toEqual(order(1));
    expect(order(1)).not.toEqual(order(2));
    expect(shuffle([1, 2, 3, 4], 5)[0].sort()).toEqual([1, 2, 3, 4]);
    expect(nextRandom(3)[0]).toBeGreaterThanOrEqual(0);
  });

  test('unseen cards come first', () => {
    const s = start({ cards: 5, seenIds: ['c0', 'c1'] });
    expect(s.deck.slice(-2).map((c) => c.id).sort()).toEqual(['c0', 'c1']);
  });

  test('estimates the cards a match needs', () => {
    expect(cardsNeeded(config({ end: { kind: 'rounds', rounds: 3 } }))).toBe(60);
    expect(cardsNeeded(config({ end: { kind: 'score', target: 10 } }))).toBe(30);
  });
});

describe('a turn', () => {
  test('correct scores one point, skip scores none, and both move to the next card', () => {
    const s = mark(begin(start()), ['correct', 'missed', 'correct']);
    expect(s.cursor).toBe(3);
    expect(liveScore(s)).toBe(2);
    expect(tallies(finishTurn(s)).s0).toEqual({ correct: 2, missed: 2, points: 2 });
  });

  test('a repeat tap cannot score a second card', () => {
    let s = reduce(begin(start()), { type: 'MARK', outcome: 'correct', now: 1000 });
    const repeat = reduce(s, { type: 'MARK', outcome: 'correct', now: 1000 + MARK_COOLDOWN_MS - 1 });
    expect(repeat).toBe(s);
    s = reduce(s, { type: 'MARK', outcome: 'correct', now: 1000 + MARK_COOLDOWN_MS });
    expect(s.cursor).toBe(2);
  });

  test('time-up ends the turn and records the card on screen as missed', () => {
    const s = reduce(begin(start()), { type: 'MARK', outcome: 'correct', now: 60_000 });
    expect(s.phase.name).toBe('review');
    expect(s.currentResults.map((r) => r.outcome)).toEqual(['missed']);
  });

  test('TIME_UP before the deadline is ignored', () => {
    const s = begin(start());
    expect(reduce(s, { type: 'TIME_UP', now: 59_999 })).toBe(s);
  });

  test('pause freezes the clock for any length of time', () => {
    let s = reduce(begin(start()), { type: 'PAUSE', now: 10_000 });
    expect(reduce(s, { type: 'MARK', outcome: 'correct', now: 11_000 })).toBe(s);
    expect(reduce(s, { type: 'TIME_UP', now: 999_000 })).toBe(s);
    s = reduce(s, { type: 'RESUME', now: 500_000 });
    expect(s.phase).toMatchObject({ name: 'playing', endsAt: 550_000 });
  });

  test('a suspension is dated to the last tick, so no time is lost', () => {
    expect(lastAliveAt(10_000, 10_100)).toBe(10_100);
    expect(lastAliveAt(10_000, 10_000 + MAX_TICK_GAP_MS + 1)).toBe(10_000);
    const s = reduce(begin(start()), { type: 'PAUSE', now: lastAliveAt(10_000, 300_000) });
    expect(s.phase).toEqual({ name: 'paused', remainingMs: 50_000 });
  });

  test('the skip limit blocks further skips but not correct answers', () => {
    const s = mark(begin(start({ rules: { missLimit: 1 } })), ['missed']);
    expect(reduce(s, { type: 'MARK', outcome: 'missed', now: 5000 })).toBe(s);
    expect(reduce(s, { type: 'MARK', outcome: 'correct', now: 5000 }).cursor).toBe(2);
  });

  test('a marked word is final, and confirming twice banks the turn once', () => {
    let s = reduce(mark(begin(start()), ['missed']), { type: 'TIME_UP', now: 60_000 });
    s = reduce(s, { type: 'CONFIRM_TURN' });
    expect(reduce(s, { type: 'CONFIRM_TURN' })).toBe(s);
    expect(tallies(s).s0).toEqual({ correct: 0, missed: 2, points: 0 });
  });
});

describe('the match', () => {
  test('alternates sides, rotates holders and counts rounds', () => {
    let s = start({ sides: 3, rules: { end: { kind: 'rounds', rounds: 3 } } });
    const order: string[] = [];
    for (let i = 0; i < 6; i++) {
      order.push(`${roundNumber(s)}:${currentSide(s).id}:${currentHolderId(s)}`);
      s = turn(s, []);
    }
    expect(order).toEqual(['1:s0:p0a', '1:s1:p1', '1:s2:p2', '2:s0:p0b', '2:s1:p1', '2:s2:p2']);
  });

  test('ends after the set rounds with the top scorer as winner', () => {
    const s = turn(turn(start(), correct(2)), correct(1));
    expect(s.phase).toEqual({ name: 'finished', winnerSideIds: ['s0'] });
    expect(begin(s)).toBe(s);
  });

  test('a tie goes to sudden death between the leaders only', () => {
    let s = turn(turn(turn(start({ sides: 3 }), correct(1)), correct(1)), []);
    expect(s.suddenDeathSideIds).toEqual(['s0', 's1']);
    s = turn(s, []);
    expect(currentSide(s).id).toBe('s1');
    s = turn(s, correct(1));
    expect(s.phase).toEqual({ name: 'finished', winnerSideIds: ['s1'] });
  });

  test('a target score is only checked at the end of a round', () => {
    const s = turn(start({ rules: { end: { kind: 'score', target: 1 } } }), correct(1));
    expect(verdict(s).over).toBe(false);
    expect(turn(s, []).phase).toEqual({ name: 'finished', winnerSideIds: ['s0'] });
  });

  test('using the last card ends the turn and then the match', () => {
    let s = mark(begin(start({ cards: 2, rules: { end: { kind: 'rounds', rounds: 5 } } })), correct(2));
    expect(s.phase.name).toBe('review');
    expect(outOfCards(s)).toBe(true);
    s = reduce(reduce(s, { type: 'CONFIRM_TURN' }), { type: 'NEXT_TURN' });
    expect(s.phase).toEqual({ name: 'finished', winnerSideIds: ['s0'] });
  });

  test('a tie with no cards left is a draw', () => {
    const s = turn(turn(start({ cards: 4 }), ['correct']), ['correct']);
    expect(s.phase).toEqual({ name: 'finished', winnerSideIds: ['s0', 's1'] });
  });
});

test('random play always ends, never repeats a card and never invents points', () => {
  for (let seed = 1; seed <= 300; seed++) {
    let rng = seed;
    const pick = <T>(items: T[]) => {
      const [r, next] = nextRandom(rng);
      rng = next;
      return items[Math.floor(r * items.length)]!;
    };
    let s = start({
      seed,
      sides: pick([2, 3, 4]),
      cards: pick([1, 5, 30, 200]),
      rules: {
        end: pick<Rules['end']>([{ kind: 'rounds', rounds: 2 }, { kind: 'score', target: 3 }]),
        missLimit: pick([null, 1]),
      },
    });
    let now = 0;
    for (let step = 0; step < 5000 && s.phase.name !== 'finished'; step++) {
      now += pick([1, 700, 2000, 9000]);
      const outcome = pick<Outcome>(['correct', 'missed']);
      // Weighted towards progress; every command is also tried in the wrong phase.
      s = reduce(s, pick<Command>([
        { type: 'START_TURN', now },
        { type: 'MARK', outcome, now },
        { type: 'MARK', outcome, now },
        { type: 'PAUSE', now },
        { type: 'RESUME', now },
        { type: 'TIME_UP', now },
        { type: 'CONFIRM_TURN' },
        { type: 'NEXT_TURN' },
      ]));
    }
    expect(s.phase.name).toBe('finished');
    const played = s.turns.flatMap((t) => t.results.map((r) => r.cardId));
    expect(new Set(played).size).toBe(played.length);
    expect(played.length).toBe(s.cursor);
  }
});

test('tilt fires once per movement and re-arms when upright', () => {
  let state = initialTilt;
  const gestures = [9, 0, 8, 9, 0, -8, 5, -9].map((z) => {
    const [next, gesture] = detectTilt(state, z);
    state = next;
    return gesture;
  });
  expect(gestures).toEqual([null, null, 'correct', null, null, 'missed', null, null]);
});
