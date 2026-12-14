import { StyleSheet } from 'react-native';
import { radius, space } from '@/theme';

/** The raised box shared by cards and rows. */
export const surface = StyleSheet.create({
  card: { borderRadius: radius.lg, padding: space.lg, borderBottomWidth: 5, borderWidth: 2, gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
});
