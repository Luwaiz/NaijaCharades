// Turns what the player chose into a match configuration the engine can run.
import { BUILTIN_PACKS } from '@/content';
import { MODES } from '@/engine/modes';
import { shuffle } from '@/engine/rng';
import type { ColorKey, Id, MatchConfig, ModeId, Player, Rules, Side } from '@/engine/types';
import { useSettings } from './settings';
import { DEFAULT_TEAMS, MAX_MIX, useSetup, type Draft } from './setup';

/** Sides get these colours in seating order. */
export const COLORS: ColorKey[] = ['green', 'coral', 'yellow', 'purple', 'blue'];

const SURPRISE_POOL = BUILTIN_PACKS.map((p) => p.id);
const RANDOM_PACKS: Partial<Record<ModeId, number>> = { quick: 3, party: 4 };

function randomPackIds(count: number, seed = Date.now()): Id[] {
  return shuffle(SURPRISE_POOL, seed | 0)[0].slice(0, count);
}

/** Each mode fixes some of the rules. Everything else is the player's choice. */
export function modeRules(mode: ModeId, rules: Rules): Rules {
  const rounds = rules.end.kind === 'rounds' ? rules.end.rounds : 3;
  if (mode === 'difficulty') return { ...rules, end: { kind: 'rounds', rounds: rounds > 4 ? 6 : 3 } };
  if (mode === 'party') return { ...rules, end: { kind: 'rounds', rounds }, missLimit: null };
  return rules;
}

/** Saves only what the player changed, not the values the mode on screen imposed. */
export function editRules(saved: Rules, shown: Rules, next: Rules): Rules {
  const changed = (Object.keys(next) as (keyof Rules)[]).filter((key) => next[key] !== shown[key]);
  return { ...saved, ...Object.fromEntries(changed.map((key) => [key, next[key]])) };
}

/** Turns the setup screens' choices into a match the engine can run. */
export function buildConfig(draft: Draft, seed?: number): MatchConfig {
  const { mode } = draft;
  const players: Player[] = [];
  const addPlayer = (name: string) => {
    const id = `player-${players.length}`;
    players.push({ id, name: name.trim() });
    return id;
  };
  // Sides are told apart by name, so repeats get a number.
  const taken = new Set<string>();
  const unique = (name: string) => {
    let candidate = name;
    for (let n = 2; taken.has(candidate.toLowerCase()); n++) candidate = `${name} ${n}`;
    taken.add(candidate.toLowerCase());
    return candidate;
  };
  const colour = (i: number) => COLORS[i % COLORS.length] as ColorKey;
  const teams = mode === 'quick' ? DEFAULT_TEAMS : draft.teams;
  const sides: Side[] =
    MODES[mode].sides === 'teams'
      ? teams.map((team, i) => ({
          id: `side-${i}`,
          name: unique(team.name.trim() || `Team ${i + 1}`),
          colorKey: colour(i),
          playerIds: (team.players.length ? team.players : ['']).map(addPlayer),
        }))
      : draft.players.map((raw, i) => {
          const name = unique(raw.trim() || `Player ${i + 1}`);
          return { id: `side-${i}`, name, colorKey: colour(i), playerIds: [addPlayer(name)] };
        });

  const random = RANDOM_PACKS[mode];
  const packIds = random ? randomPackIds(random, seed) : mode === 'category' ? [draft.categoryId] : draft.packIds.slice(0, MAX_MIX);
  return {
    mode,
    players,
    sides,
    packIds,
    rules: modeRules(mode, draft.rules),
    ...(mode === 'custom' && draft.difficulties.length < 3 && { difficulties: draft.difficulties }),
  };
}

/** Quick Play needs no setup: the saved default rules and a fresh set of categories. */
export function quickConfig(seed?: number): MatchConfig {
  return buildConfig({ ...useSetup.getState(), mode: 'quick', rules: useSettings.getState().rules }, seed);
}

/** "Play again": the same game, with new random categories for the modes that pick them. */
export function replayConfig(config: MatchConfig): MatchConfig {
  const random = RANDOM_PACKS[config.mode];
  return random ? { ...config, packIds: randomPackIds(random) } : config;
}
