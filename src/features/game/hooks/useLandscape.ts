import { useEffect } from 'react';
import { holdLandscape } from '@/services/orientation';

/** For the screens shown while the phone is on a forehead. */
export function useLandscape() {
  useEffect(() => holdLandscape(), []);
}
