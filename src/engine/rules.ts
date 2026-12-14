import type { MatchConfig, Rules } from './types';

export const DEFAULT_RULES: Rules = { turnSeconds: 60, end: { kind: 'rounds', rounds: 3 }, missLimit: null };

/** Why a match cannot be created from this setup, or null when it can. */
export function configProblem({ sides, players, rules }: MatchConfig): string | null {
  if (sides.length < 2) return 'A match needs at least two sides';
  if (new Set(sides.map((s) => s.id)).size !== sides.length) return 'Side ids must be unique';
  const known = new Set(players.map((p) => p.id));
  if (sides.some((s) => s.playerIds.length === 0 || !s.playerIds.every((id) => known.has(id)))) {
    return 'Every side needs at least one known player';
  }
  const goal = rules.end.kind === 'rounds' ? rules.end.rounds : rules.end.target;
  if (!Number.isInteger(goal) || goal < 1) return 'Rounds and target score must be at least 1';
  if (!(rules.turnSeconds > 0)) return 'A turn needs a positive duration';
  return null;
}

/** A generous guess at how many cards a match uses, to warn before they run out. */
export function cardsNeeded({ sides, rules }: Pick<MatchConfig, 'sides' | 'rules'>): number {
  return rules.end.kind === 'rounds'
    ? sides.length * rules.end.rounds * Math.ceil(rules.turnSeconds / 6)
    : sides.length * Math.ceil(rules.end.target * 1.5);
}
