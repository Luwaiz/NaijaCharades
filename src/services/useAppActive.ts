import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

const isActive = (state?: string | null) => state !== 'background' && state !== 'inactive';

export function useAppActive() {
  const [active, setActive] = useState(() => isActive(AppState.currentState));
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => setActive(isActive(state)));
    return () => sub.remove();
  }, []);
  return active;
}
