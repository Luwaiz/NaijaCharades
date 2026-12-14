import { create } from 'zustand';
import { DEFAULT_RULES } from '@/engine/rules';
import type { Rules } from '@/engine/types';
import { persist } from 'zustand/middleware';
import { persisted } from './storage';

interface SettingsState {
  onboarded: boolean;
  haptics: boolean;
  sound: boolean;
  reducedMotion: boolean;
  /** Used by Quick Play, and the starting point for new games. */
  rules: Rules;
  set: (patch: Partial<Omit<SettingsState, 'set'>>) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({ onboarded: false, haptics: true, sound: true, reducedMotion: false, rules: DEFAULT_RULES, set: (patch) => set(patch) }),
    persisted('settings'),
  ),
);
