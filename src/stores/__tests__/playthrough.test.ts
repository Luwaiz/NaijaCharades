import { activeSides } from '@/engine/round';
import { currentHolderId, currentSide, standings } from '@/engine/selectors';
import { screenDownGravity } from '@/engine/tilt';
import { turnPoints } from '@/engine/turn';
import type { MatchState, ModeId } from '@/engine/types';
import { useHistory } from '../history';
import { useMatch } from '../match';
import { usePacks } from '../packs';
import { buildConfig, editRules, modeRules } from '../config';
import { toggleInMix, useSetup } from '../setup';

jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('expo-crypto', () => ({ randomUUID: () => `match-${Math.random()}` }));
jest.mock('@/services/clock', () => ({ now: () => 0 }));

const MODE_IDS: ModeId[] = ['classic', 'quick', 'everyone', 'category', 'difficulty', 'custom', 'party'];
const match = () => useMatch.getState().match as MatchState;

/** Plays every turn to the buzzer, marking a few cards, until the game says it is over. */
function playThrough() {
  let time = 1000;
  const holders: Record<string, string[]> = {};
  for (let turns = 0; match().phase.name !== 'finished'; turns++) {
    expect(turns).toBeLessThan(200);
    const side = currentSide(match()).id;
    (holders[side] ??= []).push(currentHolderId(match()));
    const { dispatch } = useMatch.getState();
    dispatch({ type: 'START_TURN', now: time });
    // The first side does better, so the game has a winner to find.
    const marks = side === 'side-0' ? 4 : 2;
    for (let i = 0; i < marks && match().phase.name === 'playing'; i++) {
      dispatch({ type: 'MARK', outcome: i === 1 ? 'missed' : 'correct', now: (time += 1000) });
    }
    dispatch({ type: 'TIME_UP', now: (time += 200_000) });
    expect(match().phase.name).toBe('review');
    dispatch({ type: 'CONFIRM_TURN' });
    dispatch({ type: 'NEXT_TURN' });
  }
  return holders;
}

beforeEach(() => {
  useHistory.getState().clear();
  usePacks.setState({ custom: [], seenIds: [] });
});

test.each(MODE_IDS)('%s mode plays to a winner without repeating a word', (mode) => {
  const config = buildConfig({ ...useSetup.getState(), mode }, 7);
  expect(useMatch.getState().start(config)).toBe(true);
  const holders = playThrough();

  const done = match();
  const words = done.turns.flatMap((t) => t.results.map((r) => r.text.toLowerCase()));
  expect(new Set(words).size).toBe(words.length);

  const phase = done.phase as { winnerSideIds: string[] };
  const totals = standings(done);
  expect(phase.winnerSideIds).toEqual([totals[0]!.side.id]);
  for (const row of totals) {
    const expected = done.turns.filter((t) => t.sideId === row.side.id).reduce((n, t) => n + turnPoints(t.results, t.modifier), 0);
    expect(row.points).toBe(expected);
  }
  // Every side had the same number of turns.
  expect(new Set(Object.values(holders).map((h) => h.length)).size).toBe(1);
  expect(activeSides(done)).toHaveLength(done.config.sides.length);
  expect(useHistory.getState().records).toHaveLength(1);
});

test('team members take turns holding the phone', () => {
  const teams = [
    { name: 'A', players: ['Ada', 'Bola'] },
    { name: 'B', players: ['Chi', 'Dayo'] },
  ];
  useMatch.getState().start(buildConfig({ ...useSetup.getState(), mode: 'classic', teams }, 7));
  const names = (ids: string[]) => ids.map((id) => match().config.players.find((p) => p.id === id)!.name);
  const holders = playThrough();
  expect(names(holders['side-0']!)).toEqual(['Ada', 'Bola', 'Ada']);
  expect(names(holders['side-1']!)).toEqual(['Chi', 'Dayo', 'Chi']);
});

test('the next game starts with words the last one did not use', () => {
  const config = buildConfig({ ...useSetup.getState(), mode: 'classic' }, 7);
  useMatch.getState().start(config);
  playThrough();
  const used = new Set(match().turns.flatMap((t) => t.results.map((r) => r.cardId)));
  useMatch.getState().start(config);
  expect(match().deck.slice(0, 50).filter((c) => used.has(c.id))).toEqual([]);
});

test('a mode fixing a rule does not change the saved choice', () => {
  const saved = { ...useSetup.getState().rules, missLimit: 3 };
  const shown = modeRules('party', saved);
  expect(shown.missLimit).toBeNull();
  expect(editRules(saved, shown, { ...shown, turnSeconds: 90 })).toEqual({ ...saved, turnSeconds: 90 });
});

test('both platforms report a face-down screen as positive', () => {
  expect(screenDownGravity(1, 'ios')).toBeCloseTo(9.81); // iOS: face down is +1 g
  expect(screenDownGravity(-1, 'android')).toBeCloseTo(9.81); // Android: face down is -1 g
});

test('a mix takes four packs and no more', () => {
  const four = ['food', 'places', 'slang', 'school'];
  expect(toggleInMix(four, 'work')).toEqual(four);
  expect(toggleInMix(four, 'food')).toEqual(['places', 'slang', 'school']);
  expect(toggleInMix(['food'], 'work')).toEqual(['food', 'work']);

  const config = buildConfig({ ...useSetup.getState(), mode: 'classic', packIds: [...four, 'work'] }, 7);
  expect(config.packIds).toEqual(four);
  useMatch.getState().start(config);
  const mixed = new Set(match().deck.slice(0, 40).map((c) => c.id.split('-')[0]));
  expect(mixed.size).toBeGreaterThan(1);
});
