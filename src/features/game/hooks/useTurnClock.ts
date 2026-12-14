import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { lastAliveAt, MAX_TICK_GAP_MS } from '@/engine/clock';
import { now as clock } from '@/services/clock';
import { feedback } from '@/services/feedback';
import { useMatch } from '@/stores/match';

/**
 * Runs the countdown of a turn in progress: ends it at zero, and pauses it when the app
 * leaves the screen.
 */
export function useTurnClock(endsAt: number) {
  const dispatch = useMatch((s) => s.dispatch);
  // Only a change of second re-renders the screen.
  const secondsAt = useCallback((time: number) => Math.max(0, Math.ceil((endsAt - time) / 1000)), [endsAt]);
  const [seconds, setSeconds] = useState(() => secondsAt(clock()));
  const lastTick = useRef(0);

  /** False, after pausing, when the app was suspended since the last tick. */
  const stillRunning = useCallback(
    (time: number) => {
      const alive = time - lastTick.current <= MAX_TICK_GAP_MS;
      if (!alive) dispatch({ type: 'PAUSE', now: lastTick.current });
      else lastTick.current = time;
      return alive;
    },
    [dispatch],
  );

  useEffect(() => {
    lastTick.current = clock();
    const interval = setInterval(() => {
      const time = clock();
      if (!stillRunning(time)) return;
      setSeconds(secondsAt(time));
      dispatch({ type: 'TIME_UP', now: time });
    }, 100);
    return () => clearInterval(interval);
  }, [dispatch, stillRunning, secondsAt]);

  useEffect(() => {
    if (seconds > 0 && seconds <= 5) feedback.countdown();
  }, [seconds]);

  useEffect(() => {
    const pauseUnlessActive = (state?: string | null) => {
      if (state === 'background' || state === 'inactive') {
        dispatch({ type: 'PAUSE', now: lastAliveAt(lastTick.current, clock()) });
      }
    };
    pauseUnlessActive(AppState.currentState);
    const sub = AppState.addEventListener('change', pauseUnlessActive);
    return () => sub.remove();
  }, [dispatch]);

  return { seconds, stillRunning };
}
