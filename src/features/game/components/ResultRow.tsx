import { StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import type { CardResult } from '@/engine/types';
import { colors, radius, space } from '@/theme';
import { Icon } from '@/ui/Icon';
import { useResponsive } from '@/ui/responsive';
import { Txt } from '@/ui/Txt';

/** One word played, and whether it was got. */
export function ResultRow({ result, index }: { result: CardResult; index: number }) {
  const hit = result.outcome === 'correct';
  const { s } = useResponsive();
  return (
    // Only the first rows animate: a long list would otherwise stutter on slow phones.
    <Animated.View
      entering={index < 8 ? FadeInDown.delay(index * 40) : undefined}
      accessible
      accessibilityLabel={`${result.text}, ${hit ? 'correct' : 'missed'}`}
      style={[styles.row, { minHeight: s(48), backgroundColor: hit ? colors.leaf : colors.inkSoft }]}>
      <Txt variant="heading" style={styles.text}>
        {result.text}
      </Txt>
      <Icon name={hit ? 'check' : 'close'} color={hit ? colors.white : colors.coral} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    borderRadius: radius.md,
  },
  text: { flex: 1 },
});
