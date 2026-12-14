import { create } from 'zustand';

/** A short, dismissible message for problems the player should know about. */
export const useNotices = create<{ message: string | null; show: (message: string) => void; clear: () => void }>()(
  (set) => ({ message: null, show: (message) => set({ message }), clear: () => set({ message: null }) }),
);
