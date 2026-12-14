import { BONUS } from './modes';
import { shuffle } from './rng';
import { roundNumber } from './round';
import type { CardResult, Difficulty, MatchState, Modifier } from './types';

const ALL_MODIFIERS: Modifier[] = ['double', 'no-skip', 'speed', 'hard', 'bonus'];
const LEVELS: Difficulty[] = ['easy', 'medium', 'hard'];

/** Party Mode's twist for a round: each appears once before any repeats. */
export function modifierFor(state: MatchState): Modifier | null {
  if (state.config.mode !== 'party') return null;
  const index = roundNumber(state) - 1;
  const [order] = shuffle(ALL_MODIFIERS, state.seed + Math.floor(index / ALL_MODIFIERS.length));
  return order[index % ALL_MODIFIERS.length] as Modifier;
}

function levelFor(state: MatchState, modifier: Modifier | null): Difficulty | null {
  if (modifier === 'hard') return 'hard';
  if (state.config.mode !== 'difficulty') return null;
  if (state.suddenDeathSideIds) return 'hard';
  const { end } = state.config.rules;
  const rounds = end.kind === 'rounds' ? end.rounds : LEVELS.length;
  const step = Math.floor(((roundNumber(state) - 1) * LEVELS.length) / rounds);
  return LEVELS[Math.min(step, LEVELS.length - 1)] as Difficulty;
}

/** Everything that applies to the turn about to be played or in progress. */
export function turnRules(state: MatchState) {
  const modifier = modifierFor(state);
  const { turnSeconds, missLimit } = state.config.rules;
  return {
    modifier,
    difficulty: levelFor(state, modifier),
    seconds: modifier === 'speed' ? Math.round(turnSeconds / 2) : turnSeconds,
    missLimit: modifier === 'no-skip' ? 0 : missLimit,
  };
}

/** The one place a turn is scored: 1 per correct word, adjusted only by a twist. */
export function turnPoints(results: readonly CardResult[], modifier?: Modifier | null): number {
  const correct = results.filter((r) => r.outcome === 'correct').length;
  if (modifier === 'double') return correct * 2;
  if (modifier === 'bonus' && correct >= BONUS.atLeast) return correct + BONUS.points;
  return correct;
}

/** What applies to the coming or current turn. */
export type TurnRules = ReturnType<typeof turnRules>;
