import { Pressable, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNotices } from '@/stores/notices';
import { colors, radius, space } from '@/theme';
import { Txt } from '@/ui/Txt';

export function Notice() {
  const { message, clear } = useNotices();
  const insets = useSafeAreaInsets();
  if (!message) return null;
  return (
    <Animated.View entering={FadeInDown} style={[styles.wrap, { bottom: insets.bottom + space.md }]}>
      <Pressable accessibilityRole="alert" onPress={clear} style={styles.box}>
        <Txt color={colors.white} center>
          {message} Tap to dismiss.
        </Txt>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: space.lg, right: space.lg, alignItems: 'center' },
  box: { backgroundColor: '#B22F22', borderRadius: radius.md, padding: space.md, maxWidth: 640 },
});
