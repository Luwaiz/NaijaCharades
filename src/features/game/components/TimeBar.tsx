import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { now } from '@/services/clock';
import { colors } from '@/theme';
import { useResponsive } from '@/ui/responsive';

/** Drains on the UI thread, so it stays smooth without re-rendering the screen. */
export function TimeBar({ endsAt, totalMs, color }: { endsAt: number; totalMs: number; color: string }) {
  const [width, setWidth] = useState(0);
  const { s } = useResponsive();
  const bar = { height: s(8) };
  const left = useSharedValue(1);
  useEffect(() => {
    const remaining = Math.max(0, endsAt - now());
    left.set(remaining / totalMs);
    // This is information, not decoration: it runs even with reduced motion on.
    left.set(withTiming(0, { duration: remaining, easing: Easing.linear, reduceMotion: ReduceMotion.Never }));
  }, [endsAt, totalMs, left]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: (left.value - 1) * width }] }));
  return (
    <View style={[styles.track, bar]} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 && <Animated.View style={[bar, { backgroundColor: color }, style]} />}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { backgroundColor: colors.inkLine, overflow: 'hidden' },
});
