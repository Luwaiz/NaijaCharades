import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import { colors } from '@/theme';
import { useReducedMotion } from './useReducedMotion';

const palette = [colors.marigold, colors.coral, colors.leaf, colors.purple, colors.cream];

function Piece({ index }: { index: number }) {
  const { width, height } = useWindowDimensions();
  const fall = useSharedValue(0);
  useEffect(() => {
    fall.set(withDelay((index % 9) * 220, withRepeat(withTiming(1, { duration: 2400 + (index % 5) * 300 }), 3)));
  }, [fall, index]);
  const style = useAnimatedStyle(() => ({
    // Hidden before it starts and after its last fall.
    opacity: fall.value === 0 || fall.value === 1 ? 0 : 1,
    transform: [
      { translateX: ((index * 61) % 100) / 100 * width + Math.sin(fall.value * 8 + index) * 18 },
      { translateY: fall.value * (height + 40) - 20 },
      { rotate: `${fall.value * 720 + index * 30}deg` },
    ],
  }));
  return <Animated.View style={[styles.piece, { backgroundColor: palette[index % palette.length] }, style]} />;
}

export function Confetti() {
  if (useReducedMotion()) return null;
  return (
    <View style={[StyleSheet.absoluteFill, styles.layer]}>
      {Array.from({ length: 28 }, (_, i) => (
        <Piece key={i} index={i} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { overflow: 'hidden', pointerEvents: 'none' },
  piece: { position: 'absolute', width: 9, height: 14, borderRadius: 2 },
});
