import { StyleSheet } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { colors } from '@/theme';
import { Icon } from '@/ui/Icon';
import { Txt } from '@/ui/Txt';
import type { Flash } from '../hooks/useMarking';

const LOOKS = {
  correct: { label: 'Correct!', icon: 'check', background: colors.leaf },
  missed: { label: 'Skipped', icon: 'close', background: colors.coral },
  blocked: { label: 'No skipping!', icon: 'close', background: colors.inkSoft },
} as const;

/** Fills the screen for a moment, so the whole room sees the answer. */
export function MarkFlash({ flash }: { flash: Flash }) {
  const { label, icon, background } = LOOKS[flash];
  return (
    <Animated.View entering={FadeIn.duration(80)} style={[StyleSheet.absoluteFill, styles.flash, { backgroundColor: background }]}>
      <Animated.View entering={ZoomIn.duration(150)} style={styles.verdict}>
        <Icon name={icon} size={96} color={colors.white} />
        <Txt variant="hero" style={styles.label}>
          {label}
        </Txt>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flash: { alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' },
  verdict: { alignItems: 'center' },
  label: { fontSize: 56, lineHeight: 66 },
});
