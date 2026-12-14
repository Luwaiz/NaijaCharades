import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BUILTIN_PACKS } from '@/content';
import type { Id, Pack } from '@/engine/types';
import { persisted } from './storage';

export const PACK_LIMITS = { packs: 30, cards: 200, cardLength: 60, nameLength: 30, minCards: 5 };

interface PacksState {
  custom: Pack[];
  seenIds: Id[];
  save: (pack: Pack) => void;
  remove: (id: Id) => void;
  markSeen: (ids: Id[]) => void;
}

export const usePacks = create<PacksState>()(
  persist(
    (set) => ({
      custom: [],
      seenIds: [],
      save: (pack) =>
        set((s) => ({
          custom: s.custom.some((p) => p.id === pack.id)
            ? s.custom.map((p) => (p.id === pack.id ? pack : p))
            : [pack, ...s.custom],
        })),
      remove: (id) => set((s) => ({ custom: s.custom.filter((p) => p.id !== id) })),
      markSeen: (ids) =>
        set((s) => ({ seenIds: [...s.seenIds.filter((i) => !ids.includes(i)), ...ids].slice(-1000) })),
    }),
    persisted('packs'),
  ),
);

export const allPacks = (custom: Pack[]) => [...custom, ...BUILTIN_PACKS];

/** A pack needs a few cards before a game can be played with it. */
export const isPlayable = (pack: Pack) => pack.cards.length >= PACK_LIMITS.minCards;

export function usePlayablePacks() {
  const custom = usePacks((s) => s.custom);
  return allPacks(custom).filter(isPlayable);
}
