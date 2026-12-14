import { useCallback, useEffect, useRef, useState } from 'react';
import { canMiss } from '@/engine/selectors';
import type { Outcome } from '@/engine/types';
import { now as clock } from '@/services/clock';
import { feedback } from '@/services/feedback';
import { haptic } from '@/services/haptics';
import { useMatch } from '@/stores/match';

export type Flash = Outcome | 'blocked';

/** Records an answer, and says what to flash on screen in response. */
export function useMarking(stillRunning: (time: number) => boolean) {
  const dispatch = useMatch((s) => s.dispatch);
  const [flash, setFlash] = useState<Flash | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(flashTimer.current), []);

  const mark = useCallback(
    (outcome: Outcome) => {
      const time = clock();
      if (!stillRunning(time)) return;
      const before = useMatch.getState().match;
      dispatch({ type: 'MARK', outcome, now: time });
      // The engine ignores repeats and skips over the limit: give no feedback for those.
      const after = useMatch.getState().match;
      const taken = !!after && after.cursor !== before?.cursor;
      // A skip that the rules forbid says so; a repeat within the cooldown stays silent.
      const blocked = !taken && outcome === 'missed' && !!after && !canMiss(after);
      if (!taken && !blocked) return;
      if (taken) feedback[outcome]();
      else haptic.tick();
      setFlash(blocked ? 'blocked' : outcome);
      clearTimeout(flashTimer.current);
      flashTimer.current = setTimeout(() => setFlash(null), 500);
    },
    [dispatch, stillRunning],
  );

  return { flash, mark };
}
