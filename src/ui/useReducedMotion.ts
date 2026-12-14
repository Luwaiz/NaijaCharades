import { useReducedMotion as useSystemReducedMotion } from 'react-native-reanimated';
import { useSettings } from '@/stores/settings';

export function useReducedMotion() {
  const system = useSystemReducedMotion();
  const chosen = useSettings((s) => s.reducedMotion);
  return system || chosen;
}
