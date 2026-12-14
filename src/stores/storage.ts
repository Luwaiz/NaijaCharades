import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, type PersistOptions, type StateStorage } from 'zustand/middleware';
import { useNotices } from './notices';

const report = (message: string, error: unknown) => {
  console.warn(message, error);
  useNotices.getState().show(message);
};

/**
 * The only module that touches AsyncStorage. It never throws: a store that fails to read
 * would otherwise never finish loading and leave the app stuck on the splash screen.
 */
export const safeStorage: StateStorage = {
  getItem: async (name) => {
    let value: string | null = null;
    try {
      value = await AsyncStorage.getItem(name);
      if (value !== null) JSON.parse(value);
      return value;
    } catch (error) {
      report('Some saved data could not be read, so it was reset.', error);
      // Keep the unreadable copy rather than silently overwriting it.
      if (value !== null) await AsyncStorage.setItem(`${name}:corrupt`, value).catch(() => {});
      return null;
    }
  },
  setItem: async (name, value) => {
    try {
      await AsyncStorage.setItem(name, value);
    } catch (error) {
      report('Could not save. Your phone may be low on storage.', error);
    }
  },
  removeItem: async (name) => {
    try {
      await AsyncStorage.removeItem(name);
    } catch (error) {
      report('Could not remove saved data.', error);
    }
  },
};

export function persisted<S, P = S>(name: string, extra?: Partial<PersistOptions<S, P>>): PersistOptions<S, P> {
  return {
    name: `nc:${name}`,
    version: 1,
    storage: createJSONStorage<P>(() => safeStorage),
    // Add per-version upgrades here when a stored shape changes.
    migrate: (state) => state as P,
    ...extra,
  };
}
