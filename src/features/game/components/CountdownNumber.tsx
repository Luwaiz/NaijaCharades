import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { colors } from '@/theme';
import { useResponsive } from '@/ui/responsive';
import { Txt } from '@/ui/Txt';

/** One beat of the 3-2-1, inside a ring that pulses with it. */
export function CountdownNumber({ count }: { count: number }) {
  const { s } = useResponsive();
  const ring = { width: s(170), height: s(170), borderRadius: s(85), borderWidth: s(8) };
  return (
    <View style={[styles.box, { width: s(180), height: s(170) }]}>
      <Animated.View key={`ring-${count}`} entering={ZoomIn.duration(700)} style={[styles.ring, ring]} />
      <Animated.View key={count} entering={ZoomIn.duration(250)}>
        <Txt variant="hero" color={colors.marigold} style={styles.number}>
          {count}
        </Txt>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', borderColor: colors.inkLine },
  number: { fontSize: 110, lineHeight: 126 },
});
