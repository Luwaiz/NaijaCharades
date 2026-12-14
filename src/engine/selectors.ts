import { activeSides, turnsTaken } from './round';
import { turnPoints, turnRules } from './turn';
import type { Id, MatchState, Side, Tally } from './types';

export { roundNumber } from './round';

export function tallies(state: Pick<MatchState, 'config' | 'turns'>): Record<Id, Tally> {
  const out: Record<Id, Tally> = {};
  for (const side of state.config.sides) out[side.id] = { correct: 0, missed: 0, points: 0 };
  for (const turn of state.turns) {
    const t = out[turn.sideId];
    if (!t) continue;
    for (const r of turn.results) t[r.outcome] += 1;
    t.points += turnPoints(turn.results, turn.modifier);
  }
  return out;
}

/** The active side with the fewest turns, in seating order. */
export function currentSide(state: MatchState): Side {
  return activeSides(state).reduce((best, side) =>
    turnsTaken(state.turns, side.id) < turnsTaken(state.turns, best.id) ? side : best,
  );
}

export function currentHolderId(state: MatchState): Id {
  const side = currentSide(state);
  return side.playerIds[turnsTaken(state.turns, side.id) % side.playerIds.length] as Id;
}

export function playerName(state: Pick<MatchState, 'config'>, id: Id): string {
  return state.config.players.find((p) => p.id === id)?.name ?? '';
}

function missedThisTurn(state: MatchState): number {
  return state.currentResults.filter((r) => r.outcome === 'missed').length;
}

export function canMiss(state: MatchState): boolean {
  const limit = turnRules(state).missLimit;
  return limit === null || missedThisTurn(state) < limit;
}

export function outOfCards(state: Pick<MatchState, 'deck' | 'cursor'>): boolean {
  return state.cursor >= state.deck.length;
}

/** The current side's total including the turn in progress. */
export function liveScore(state: MatchState): number {
  const banked = (tallies(state)[currentSide(state).id] as Tally).points;
  return banked + turnPoints(state.currentResults, turnRules(state).modifier);
}

/** Sides ordered by points, best first. */
export function standings(state: Pick<MatchState, 'config' | 'turns'>) {
  const t = tallies(state);
  return state.config.sides
    .map((side) => ({ side, ...(t[side.id] as Tally) }))
    .sort((a, b) => b.points - a.points);
}

export type Verdict =
  | { over: false; suddenDeathSideIds: Id[] | null }
  | { over: true; winnerSideIds: Id[] };

/**
 * Decides what follows the turns confirmed so far. Ends on a completed round, or when the
 * cards are gone; several winners means a draw.
 */
export function verdict(state: MatchState): Verdict {
  const active = activeSides(state);
  const counts = active.map((s) => turnsTaken(state.turns, s.id));
  const keep: Verdict = { over: false, suddenDeathSideIds: state.suddenDeathSideIds };
  const spent = outOfCards(state);
  if (!spent && new Set(counts).size !== 1) return keep;

  const t = tallies(state);
  const best = Math.max(...active.map((s) => (t[s.id] as Tally).points));
  const leaders = active.filter((s) => (t[s.id] as Tally).points === best).map((s) => s.id);
  const { end } = state.config.rules;
  const reached =
    state.suddenDeathSideIds !== null ||
    (end.kind === 'rounds' ? (counts[0] as number) >= end.rounds : best >= end.target);

  if (spent) return { over: true, winnerSideIds: leaders };
  if (!reached) return keep;
  return leaders.length === 1
    ? { over: true, winnerSideIds: leaders }
    : { over: false, suddenDeathSideIds: leaders };
}
