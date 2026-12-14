import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { colors, space } from '@/theme';
import { Drum } from '@/ui/art';
import { useResponsive } from '@/ui/responsive';
import { Txt } from '@/ui/Txt';

/** The mascot and name at the top of the home screen. */
export function Brand() {
  const { isShort } = useResponsive();
  return (
    <Animated.View entering={ZoomIn.springify()} style={styles.brand}>
      <Drum size={isShort ? 70 : 110} />
      <Txt variant="hero" center>
        Naija
      </Txt>
      <View style={styles.badge}>
        <Txt variant="hero" color={colors.text}>
          Charades
        </Txt>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  brand: { alignItems: 'center' },
  badge: { backgroundColor: colors.marigold, paddingHorizontal: space.lg, borderRadius: 14, transform: [{ rotate: '-3deg' }] },
});
