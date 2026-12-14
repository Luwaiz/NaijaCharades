import { useEffect, useState } from 'react';
import { useHistory } from './history';
import { useMatch } from './match';
import { usePacks } from './packs';
import { useSettings } from './settings';
import { useSetup } from './setup';

const stores = [useSettings, useSetup, useMatch, useHistory, usePacks];
const allHydrated = () => stores.every((s) => s.persist.hasHydrated());

export function useHydrated() {
  const [ready, setReady] = useState(allHydrated);
  useEffect(() => {
    const check = () => setReady(allHydrated());
    const unsubscribers = stores.map((s) => s.persist.onFinishHydration(check));
    check();
    return () => unsubscribers.forEach((u) => u());
  }, []);
  return ready;
}
