import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { playerName } from '@/engine/selectors';
import type { LifetimeStats, MatchRecord, MatchState } from '@/engine/types';
import { persisted } from './storage';

const EMPTY_STATS: LifetimeStats = {
  matchesPlayed: 0,
  cardsGuessed: 0,
  cardsMissed: 0,
  bestTurn: null,
  winsByName: {},
};

export function toRecord(match: MatchState, finishedAt: number): MatchRecord | null {
  if (match.phase.name !== 'finished') return null;
  const { id, startedAt, config, turns } = match;
  return { id, startedAt, finishedAt, config, turns, winnerSideIds: match.phase.winnerSideIds };
}

function addToStats(stats: LifetimeStats, record: MatchRecord): LifetimeStats {
  const next: LifetimeStats = {
    ...stats,
    matchesPlayed: stats.matchesPlayed + 1,
    winsByName: { ...stats.winsByName },
  };
  for (const turn of record.turns) {
    const correct = turn.results.filter((r) => r.outcome === 'correct').length;
    next.cardsGuessed += correct;
    next.cardsMissed += turn.results.length - correct;
    if (correct > (next.bestTurn?.correct ?? 0)) {
      const side = record.config.sides.find((s) => s.id === turn.sideId);
      next.bestTurn = { playerName: playerName(record, turn.holderId) || side?.name || '', correct };
    }
  }
  for (const side of record.config.sides) {
    // A draw is nobody's win.
    if (record.winnerSideIds.length === 1 && record.winnerSideIds[0] === side.id) next.winsByName[side.name] = (next.winsByName[side.name] ?? 0) + 1;
  }
  return next;
}

interface HistoryState {
  records: MatchRecord[];
  stats: LifetimeStats;
  add: (record: MatchRecord) => void;
  clear: () => void;
}

export const useHistory = create<HistoryState>()(
  persist(
    (set) => ({
      records: [],
      stats: EMPTY_STATS,
      add: (record) =>
        set((s) =>
          s.records.some((r) => r.id === record.id)
            ? s
            : { records: [record, ...s.records].slice(0, 50), stats: addToStats(s.stats, record) },
        ),
      clear: () => set({ records: [], stats: EMPTY_STATS }),
    }),
    persisted('history'),
  ),
);
