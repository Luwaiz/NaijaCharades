import { Pressable, StyleSheet, View } from 'react-native';
import type { Outcome } from '@/engine/types';
import { colors, space } from '@/theme';
import { useResponsive } from '@/ui/responsive';
import { Txt } from '@/ui/Txt';

/** Only for a phone that cannot sense tilting, so the game is still playable. */
export function TapZones({ onMark }: { onMark: (outcome: Outcome) => void }) {
  const { s } = useResponsive();
  return (
    <View style={[styles.zones, { top: s(80) }]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Skip" style={styles.half} onPress={() => onMark('missed')} />
      <Pressable accessibilityRole="button" accessibilityLabel="Correct" style={styles.half} onPress={() => onMark('correct')} />
      <Txt center color={colors.onInkSoft} style={styles.hint}>
        This phone cannot sense tilting. Tap the right side for correct, the left to skip.
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  // Below the top bar, so the pause button stays reachable.
  zones: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row' },
  half: { flex: 1 },
  hint: { position: 'absolute', bottom: space.lg, left: space.xl, right: space.xl, fontSize: 12, pointerEvents: 'none' },
});
