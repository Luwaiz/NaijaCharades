import { Accelerometer } from 'expo-sensors';
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { detectTilt, initialTilt, screenDownGravity, smooth, TILT_UPRIGHT } from '@/engine/tilt';
import type { Outcome } from '@/engine/types';

export type MotionStatus = 'checking' | 'ready' | 'unavailable';

// The plain accelerometer, not DeviceMotion: that one also needs a gyroscope, which many
// budget Android phones do not have.
/** Watches the phone while enabled, reporting tilt gestures and whether it is upright. */
export function useTilt(enabled: boolean, onTilt?: (outcome: Outcome) => void) {
  const [status, setStatus] = useState<MotionStatus>('checking');
  const [upright, setUpright] = useState(false);
  const handler = useRef(onTilt);
  useEffect(() => {
    handler.current = onTilt;
  });

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let subscription: { remove: () => void } | undefined;
    let state = initialTilt;
    let z: number | null = null;
    // Some devices claim a sensor but never report: fall back to the buttons.
    const silent = setTimeout(() => setStatus('unavailable'), 2000);
    (async () => {
      const usable = await Accelerometer.isAvailableAsync();
      if (cancelled) return;
      if (!usable) return setStatus('unavailable');
      Accelerometer.setUpdateInterval(80);
      subscription = Accelerometer.addListener((reading) => {
        clearTimeout(silent);
        z = smooth(z, screenDownGravity(reading.z, Platform.OS));
        setStatus('ready');
        setUpright(Math.abs(z) < TILT_UPRIGHT);
        const [next, gesture] = detectTilt(state, z);
        state = next;
        if (gesture) handler.current?.(gesture);
      });
    })().catch(() => !cancelled && setStatus('unavailable'));
    return () => {
      cancelled = true;
      clearTimeout(silent);
      subscription?.remove();
    };
  }, [enabled]);

  return { status: enabled ? status : ('unavailable' as MotionStatus), upright };
}
