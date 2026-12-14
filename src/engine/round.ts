import type { Id, MatchState, Side, TurnRecord } from './types';

export function activeSides(state: MatchState): Side[] {
  const ids = state.suddenDeathSideIds;
  return ids ? state.config.sides.filter((s) => ids.includes(s.id)) : state.config.sides;
}

export function turnsTaken(turns: TurnRecord[], sideId: Id): number {
  return turns.filter((t) => t.sideId === sideId).length;
}

export function roundNumber(state: MatchState): number {
  return Math.min(...activeSides(state).map((s) => turnsTaken(state.turns, s.id))) + 1;
}
