import { useRouter } from 'expo-router';
import { useState } from 'react';
import type { MatchConfig } from '@/engine/types';
import { useMatch } from '@/stores/match';
import { Dialog } from '@/ui/Dialog';

/** Starts a match and opens it, asking first if an unfinished game would be lost. */
export function useStartMatch() {
  const router = useRouter();
  const [pending, setPending] = useState<MatchConfig | null>(null);
  const [failed, setFailed] = useState(false);

  const launch = (config: MatchConfig) => {
    setPending(null);
    if (!useMatch.getState().start(config)) return setFailed(true);
    if (router.canDismiss()) router.dismissAll();
    router.push('/game');
  };

  const request = (config: MatchConfig) => {
    const current = useMatch.getState().match;
    if (current && current.phase.name !== 'finished') setPending(config);
    else launch(config);
  };

  const dialog = (
    <>
    <Dialog
      visible={failed}
      title="Could not start"
      message="Pick at least one category with words in it, then try again."
      confirmLabel="OK"
      onConfirm={() => setFailed(false)}
    />
    <Dialog
      visible={!!pending}
      title="Start a new game?"
      message="The game you haven't finished will be lost."
      confirmLabel="Start new game"
      onConfirm={() => pending && launch(pending)}
      onCancel={() => setPending(null)}
    />
    </>
  );
  return { request, dialog };
}
