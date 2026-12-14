import { useHistory } from '../history';
import { useMatch } from '../match';
import { buildConfig } from '../config';
import { saveDefaultRules, useSetup } from '../setup';
import { useSettings } from '../settings';
import { safeStorage } from '../storage';
import { useNotices } from '../notices';
import { DEFAULT_RULES } from '@/engine/rules';
import AsyncStorage from '@react-native-async-storage/async-storage';

jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('expo-crypto', () => ({ randomUUID: () => `id-${Math.random()}` }));

const draft = {
  mode: 'classic' as const,
  categoryId: 'food',
  difficulties: ['easy', 'medium', 'hard'] as ('easy' | 'medium' | 'hard')[],
  teams: [
    { name: ' Lions ', players: [] },
    { name: 'lions', players: ['Ada'] },
  ],
  players: [],
  packIds: ['food'],
  rules: { ...DEFAULT_RULES, end: { kind: 'rounds' as const, rounds: 1 } },
};

test('team names are trimmed and kept distinct', () => {
  expect(buildConfig(draft).sides.map((s) => s.name)).toEqual(['Lions', 'lions 2']);
});

test('a finished match is recorded in history exactly once', () => {
  let time = 0;
  jest.spyOn(performance, 'now').mockImplementation(() => time);
  expect(useMatch.getState().start(buildConfig(draft))).toBe(true);
  const { dispatch } = useMatch.getState();
  for (const outcome of ['correct', 'missed'] as const) {
    dispatch({ type: 'START_TURN', now: time });
    dispatch({ type: 'MARK', outcome, now: (time += 1000) });
    dispatch({ type: 'TIME_UP', now: (time += 60_000) });
    dispatch({ type: 'CONFIRM_TURN' });
    dispatch({ type: 'NEXT_TURN' });
  }
  dispatch({ type: 'NEXT_TURN' });

  const { records, stats } = useHistory.getState();
  expect(records).toHaveLength(1);
  expect(stats).toMatchObject({ matchesPlayed: 1, cardsGuessed: 1, cardsMissed: 3, winsByName: { Lions: 1 } });
});

test('packs without cards cannot start a match', () => {
  expect(useMatch.getState().start(buildConfig({ ...draft, packIds: ['nothing'] }))).toBe(false);
});

test('default game settings carry into the next game', () => {
  const rules = { ...DEFAULT_RULES, turnSeconds: 90 as const };
  saveDefaultRules(rules);
  expect(useSettings.getState().rules).toEqual(rules);
  expect(useSetup.getState().rules).toEqual(rules);
});

test('unreadable saved data is set aside instead of blocking startup', async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  await AsyncStorage.setItem('nc:broken', '{not json');
  await expect(safeStorage.getItem('nc:broken')).resolves.toBeNull();
  await expect(AsyncStorage.getItem('nc:broken:corrupt')).resolves.toBe('{not json');
  expect(useNotices.getState().message).toMatch(/could not be read/);
});

test('a failed write is reported, not thrown', async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('disk full'));
  await expect(safeStorage.setItem('nc:x', '{}')).resolves.toBeUndefined();
  expect(useNotices.getState().message).toMatch(/Could not save/);
});

describe('each mode builds the right match', () => {
  const base = { ...draft, players: ['Ada', 'Bola', 'Chidi'], packIds: ['food', 'places'], categoryId: 'football' };

  test('Classic uses the chosen teams and categories', () => {
    expect(buildConfig(base)).toMatchObject({ mode: 'classic', packIds: ['food', 'places'] });
  });

  test('Quick Play ignores the draft teams and picks three categories', () => {
    const config = buildConfig({ ...base, mode: 'quick' }, 5);
    expect(config.sides.map((s) => s.name)).toEqual(['Lagos Lions', 'Abuja Eagles']);
    expect(config.packIds).toHaveLength(3);
    expect(buildConfig({ ...base, mode: 'quick' }, 6).packIds).not.toEqual(config.packIds);
  });

  test('Everyone Plays makes each player a side', () => {
    expect(buildConfig({ ...base, mode: 'everyone' }).sides.map((s) => s.name)).toEqual(['Ada', 'Bola', 'Chidi']);
  });

  test('Category Challenge uses one category', () => {
    expect(buildConfig({ ...base, mode: 'category' }).packIds).toEqual(['football']);
  });

  test('Difficulty Challenge plays 3 or 6 rounds', () => {
    const rounds = (n: number) =>
      buildConfig({ ...base, mode: 'difficulty', rules: { ...base.rules, end: { kind: 'rounds', rounds: n } } }).rules.end;
    expect(rounds(1)).toEqual({ kind: 'rounds', rounds: 3 });
    expect(rounds(7)).toEqual({ kind: 'rounds', rounds: 6 });
  });

  test('only a Custom Game filters by difficulty', () => {
    const picked = { ...base, difficulties: ['hard' as const] };
    expect(buildConfig({ ...picked, mode: 'custom' }).difficulties).toEqual(['hard']);
    expect(buildConfig(picked).difficulties).toBeUndefined();
  });

  test('Party Mode picks four categories and removes the skip limit', () => {
    const config = buildConfig({ ...base, mode: 'party', rules: { ...base.rules, missLimit: 1 } }, 9);
    expect(config.packIds).toHaveLength(4);
    expect(config.rules.missLimit).toBeNull();
  });
});
