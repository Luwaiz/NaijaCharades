import { StyleSheet, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { colors, space } from '@/theme';
import { Txt } from './Txt';

/** Friendly stand-in for a list with nothing in it yet. */
export function EmptyState({ art, title, message, children }: {
  art: React.ReactNode;
  title: string;
  message: string;
  children?: React.ReactNode;
}) {
  return (
    <Animated.View entering={FadeInUp.duration(250)} style={styles.box}>
      {art}
      <Txt variant="heading" center>
        {title}
      </Txt>
      <Txt center color={colors.onInkSoft}>
        {message}
      </Txt>
      {children && <View style={styles.actions}>{children}</View>}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: space.md, paddingTop: space.lg },
  actions: { alignSelf: 'stretch', paddingTop: space.sm },
});
