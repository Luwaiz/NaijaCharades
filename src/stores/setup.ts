import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_RULES } from '@/engine/rules';
import type { Difficulty, Id, ModeId, Rules } from '@/engine/types';
import { useSettings } from './settings';
import { persisted } from './storage';

export const LIMITS = { teams: { min: 2, max: 4 }, players: { min: 2, max: 8 } };
/** The most packs one game mixes together. */
export const MAX_MIX = 4;

/** Adds or removes a pack. A full mix takes nothing more until one is removed. */
export function toggleInMix(mix: Id[], id: Id): Id[] {
  if (mix.includes(id)) return mix.filter((x) => x !== id);
  return mix.length < MAX_MIX ? [...mix, id] : mix;
}

export interface DraftTeam {
  name: string;
  players: string[];
}

export const DEFAULT_TEAMS: DraftTeam[] = [
  { name: 'Lagos Lions', players: [] },
  { name: 'Abuja Eagles', players: [] },
];

export interface Draft {
  mode: ModeId;
  teams: DraftTeam[];
  players: string[];
  packIds: Id[];
  /** Category Challenge's single pick, kept apart from the multi-select. */
  categoryId: Id;
  difficulties: Difficulty[];
  rules: Rules;
}

interface SetupState extends Draft {
  set: (patch: Partial<Draft>) => void;
}

const initialDraft: Draft = {
  mode: 'classic',
  teams: DEFAULT_TEAMS,
  players: ['Ada', 'Tunde'],
  packIds: ['food', 'everyday-wahala', 'places'],
  categoryId: 'food',
  difficulties: ['easy', 'medium', 'hard'],
  rules: DEFAULT_RULES,
};

export const useSetup = create<SetupState>()(
  persist(
    (set) => ({ ...initialDraft, set: (patch) => set(patch) }),
    persisted<SetupState>('setup', {
      version: 2,
      // Version 1 stored a teams/individual switch where the game mode now lives.
      migrate: (old) => ({ ...(old as SetupState), mode: 'classic' }),
    }),
  ),
);

/** Changing the defaults also changes what the next game starts with. */
export function saveDefaultRules(rules: Rules) {
  useSettings.getState().set({ rules });
  useSetup.getState().set({ rules });
}
