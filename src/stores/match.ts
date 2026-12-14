import { randomUUID } from 'expo-crypto';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createMatch, reduce } from '@/engine/reducer';
import { now as turnClock } from '@/services/clock';
import type { Command, MatchConfig, MatchState } from '@/engine/types';
import { toRecord, useHistory } from './history';
import { allPacks, usePacks } from './packs';
import { persisted } from './storage';

interface MatchStore {
  match: MatchState | null;
  savedAt: number;
  /** Returns false when the setup cannot be played, such as packs with no cards. */
  start: (config: MatchConfig) => boolean;
  dispatch: (command: Command) => void;
  clear: () => void;
}

export const useMatch = create<MatchStore>()(
  persist(
    (set, get) => ({
      match: null,
      savedAt: 0,
      start: (config) => {
        const { custom, seenIds } = usePacks.getState();
        const cards = allPacks(custom)
          .filter((p) => config.packIds.includes(p.id))
          .flatMap((p) => p.cards);
        if (cards.length === 0) return false;
        const startedAt = Date.now();
        let match: MatchState;
        try {
          match = createMatch(config, cards, { id: randomUUID(), seed: startedAt | 0, now: startedAt, seenIds });
        } catch (error) {
          console.warn(error);
          return false;
        }
        set({ match, savedAt: turnClock() });
        return true;
      },
      dispatch: (command) => {
        const current = get().match;
        if (!current) return;
        const match = reduce(current, command);
        if (match === current) return;
        set({ match, savedAt: turnClock() });
        if (command.type === 'CONFIRM_TURN') {
          usePacks.getState().markSeen(match.turns.at(-1)?.results.map((r) => r.cardId) ?? []);
        }
        const record = toRecord(match, Date.now());
        if (record) useHistory.getState().add(record);
      },
      clear: () => set({ match: null }),
    }),
    persisted<MatchStore>('match', {
      version: 3,
      // Matches saved before game modes existed cannot be continued.
      migrate: () => ({ match: null, savedAt: 0 }) as MatchStore,
      // A turn interrupted by the app closing comes back paused.
      onRehydrateStorage: () => (state) => {
        if (state?.match?.phase.name === 'playing') state.dispatch({ type: 'PAUSE', now: state.savedAt });
      },
    }),
  ),
);
