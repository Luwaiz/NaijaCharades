import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeOut, ZoomIn, FadeInDown } from 'react-native-reanimated';
import { colors, space } from '@/theme';
import { Drum } from '@/ui/art';
import { Pattern } from '@/ui/Pattern';
import { useResponsive } from '@/ui/responsive';
import { Txt } from '@/ui/Txt';

/** Animated splash shown once, over the first screen. */
export function Intro({ onDone }: { onDone: () => void }) {
  const { isShort } = useResponsive();
  useEffect(() => {
    const timer = setTimeout(onDone, 1200);
    return () => clearTimeout(timer);
  }, [onDone]);
  return (
    <Animated.View exiting={FadeOut.duration(300)} style={[StyleSheet.absoluteFill, styles.root]}>
      <Pattern color={colors.marigold} opacity={0.1} />
      <Pressable accessibilityLabel="Skip intro" onPress={onDone} style={StyleSheet.absoluteFill} />
      <Animated.View entering={ZoomIn.springify()}>
        <Drum size={isShort ? 120 : 200} />
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(250)} style={styles.titles}>
        <Txt variant="hero" center>
          Naija
        </Txt>
        <View style={styles.badge}>
          <Txt variant="hero" color={colors.text}>
            Charades
          </Txt>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  titles: { gap: space.xs },
  root: { backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center', gap: space.xl },
  badge: { backgroundColor: colors.marigold, paddingHorizontal: space.lg, borderRadius: 14, transform: [{ rotate: '-3deg' }] },
});
