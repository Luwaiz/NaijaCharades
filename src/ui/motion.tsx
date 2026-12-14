import { useEffect, useRef, useState } from 'react';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { Txt } from './Txt';
import { useReducedMotion } from './useReducedMotion';

/** Gives its children a small pop whenever `value` changes. */
export function Bump({ value, children }: { value: unknown; children: React.ReactNode }) {
  const scale = useSharedValue(1);
  const previous = useRef(value);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  useEffect(() => {
    if (previous.current === value) return;
    previous.current = value;
    scale.set(withSequence(withTiming(1.4, { duration: 110 }), withTiming(1, { duration: 170 })));
  }, [value, scale]);
  return <Animated.View style={style}>{children}</Animated.View>;
}

/** A number that ticks up to its value, so a score change can be seen happening. */
export function CountUp({ from = 0, to, ...text }: { from?: number; to: number } & Omit<React.ComponentProps<typeof Txt>, 'children'>) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(from);
  useEffect(() => {
    if (reduced || shown === to) return;
    const step = Math.sign(to - shown) * Math.max(1, Math.ceil(Math.abs(to - shown) / 8));
    const timer = setTimeout(() => setShown(shown + step), shown === from ? 450 : 90);
    return () => clearTimeout(timer);
  }, [from, reduced, shown, to]);
  return (
    <Bump value={shown}>
      <Txt {...text}>{reduced ? to : shown}</Txt>
    </Bump>
  );
}
