import { usePreventRemove, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import type { MatchState } from '@/engine/types';
import { now } from '@/services/clock';
import { useMatch } from '@/stores/match';

/** Stops an unfinished game being left by accident, and handles leaving on purpose. */
export function useLeaveGame(phase: MatchState['phase'] | undefined) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [exit, setExit] = useState<'keep' | 'discard' | null>(null);

  usePreventRemove(!!phase && phase.name !== 'finished' && !exit, () => {
    if (phase?.name === 'playing') useMatch.getState().dispatch({ type: 'PAUSE', now: now() });
    setAsking(true);
  });

  // Navigate only after the back guard has been released by the render above.
  useEffect(() => {
    if (!exit) return;
    if (router.canDismiss()) router.dismissAll();
    else router.replace('/');
    if (exit === 'discard') useMatch.getState().clear();
  }, [exit, router]);

  return {
    /** True while the "Leave the game?" question is showing. */
    asking,
    leaving: !!exit,
    stay: () => setAsking(false),
    leave: () => {
      setAsking(false);
      setExit('keep');
    },
    discard: () => setExit('discard'),
  };
}
