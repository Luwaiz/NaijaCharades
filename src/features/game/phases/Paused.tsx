import { useState } from 'react';
import type { Mode } from '@/engine/modes';
import { now } from '@/services/clock';
import { useMatch } from '@/stores/match';
import { colors } from '@/theme';
import { Button } from '@/ui/Button';
import { Dialog } from '@/ui/Dialog';
import { Txt } from '@/ui/Txt';
import { Countdown } from '../components/Countdown';
import { GameShell } from '../components/GameShell';
import { Split } from '../components/Split';

export function Paused({ remainingMs, holder, held, onExit, onEnd }: {
  remainingMs: number;
  holder: Mode['holder'];
  held: boolean;
  onExit: () => void;
  onEnd: () => void;
}) {
  const dispatch = useMatch((s) => s.dispatch);
  const [confirming, setConfirming] = useState(false);
  // Resuming counts down again, so the holder has time to get the phone back in place.
  const [counting, setCounting] = useState(false);
  const [resume] = useState(() => () => dispatch({ type: 'RESUME', now: now() }));
  if (counting) return <Countdown holder={holder} held={held} onDone={resume} />;
  return (
    <GameShell background={colors.inkSoft}>
      <Split
        left={
          <>
            <Txt variant="hero" center>
              Paused
            </Txt>
            <Txt variant="heading" center color={colors.marigold}>
              {Math.ceil(remainingMs / 1000)} seconds left
            </Txt>
            <Txt center color={colors.onInkSoft}>
              {holder === 'guesser' ? 'Put the phone back on your forehead before resuming.' : 'Keep the screen to yourself.'}
            </Txt>
          </>
        }
        right={
          <>
            <Button size="lg" tone="leaf" icon="play" label="Resume" onPress={() => setCounting(true)} />
            <Button tone="cream" label="Save and leave" onPress={onExit} />
            <Button tone="coral" label="End game" onPress={() => setConfirming(true)} />
          </>
        }
      />
      <Dialog
        visible={confirming}
        title="End this game?"
        message="The scores will not be saved."
        confirmLabel="End game"
        onConfirm={onEnd}
        onCancel={() => setConfirming(false)}
      />
    </GameShell>
  );
}
