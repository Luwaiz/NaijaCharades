import { StyleSheet, View, type ViewProps } from 'react-native';
import { space } from '@/theme';

/** Items side by side, centred on each other. */
export function Row({ gap = space.sm, style, ...rest }: ViewProps & { gap?: number }) {
  return <View {...rest} style={[styles.row, { gap }, style]} />;
}

/** Items side by side, moving to a new line when they run out of room. */
export function Wrap({ gap = space.sm, style, ...rest }: ViewProps & { gap?: number }) {
  return <View {...rest} style={[styles.wrap, { gap }, style]} />;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
});
