import { useEffect, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { feedback } from '@/services/feedback';
import { space } from '@/theme';
import { Drum } from '@/ui/art';
import { Txt } from '@/ui/Txt';
import { GameShell } from './GameShell';

const SUSPENSE_MS = 2200;

/** Builds a moment of suspense before naming the winner. Tap to skip it. */
export function WinnerSuspense({ onReveal }: { onReveal: () => void }) {
  const [dots, setDots] = useState(0);
  useEffect(() => {
    feedback.drumroll();
    const reveal = setTimeout(onReveal, SUSPENSE_MS);
    const beat = setInterval(() => setDots((d) => (d + 1) % 4), 280);
    return () => {
      clearTimeout(reveal);
      clearInterval(beat);
    };
  }, [onReveal]);
  return (
    <GameShell>
      <Pressable accessibilityLabel="Show the winner now" onPress={onReveal} style={styles.stage}>
        <Animated.View entering={ZoomIn.duration(SUSPENSE_MS)}>
          <Drum size={180} />
        </Animated.View>
        <Txt variant="title" center>
          And the winner is{'.'.repeat(dots)}
        </Txt>
      </Pressable>
    </GameShell>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg },
});
