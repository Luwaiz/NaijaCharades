import { useKeepAwake } from 'expo-keep-awake';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { Mode } from '@/engine/modes';
import { feedback } from '@/services/feedback';
import { useTilt } from '@/services/motion';
import { useAppActive } from '@/services/useAppActive';
import { colors, space } from '@/theme';
import { ForeheadArt } from '@/ui/art';
import { Button } from '@/ui/Button';
import { Txt } from '@/ui/Txt';
import { useLandscape } from '../hooks/useLandscape';
import { CountdownNumber } from './CountdownNumber';
import { GameShell } from './GameShell';

/** 3-2-1. Waits for the phone to be upright when tilt controls are usable. */
export function Countdown({ holder, held = false, onDone }: {
  holder: Mode['holder'];
  held?: boolean;
  onDone: () => void;
}) {
  useKeepAwake();
  useLandscape();
  const tilt = useTilt(true);
  const active = useAppActive();
  const [count, setCount] = useState(3);
  const [skipWait, setSkipWait] = useState(false);
  const waiting = !skipWait && tilt.status !== 'unavailable' && !tilt.upright;
  const paused = waiting || held || !active;

  useEffect(() => {
    if (paused) return;
    feedback.countdown();
    const timer = setTimeout(() => {
      if (count > 1) return setCount(count - 1);
      feedback.start();
      onDone();
    }, 1000);
    return () => clearTimeout(timer);
  }, [paused, count, onDone]);

  return (
    <GameShell background={colors.inkSoft}>
      <View style={styles.stage}>
        <Txt variant="title" center>
          {holder === 'guesser' ? 'Put the phone on your forehead' : 'Hold the phone so only you can see it'}
        </Txt>
        {waiting ? (
          <>
            <ForeheadArt size={160} />
            <Button size="sm" tone="ink" label="Start anyway" onPress={() => setSkipWait(true)} />
          </>
        ) : (
          <CountdownNumber count={count} />
        )}
      </View>
    </GameShell>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg, padding: space.xl },
});
