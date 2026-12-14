import { ScrollView, StyleSheet, View } from 'react-native';
import { MAX_WIDTH, space } from '@/theme';
import { useResponsive } from '@/ui/responsive';

/** Two columns in landscape, stacked in portrait. Scrolls if the phone is short. */
export function Split({ left, right }: { left: React.ReactNode; right: React.ReactNode }) {
  const { s, isLandscape: wide } = useResponsive();
  const column = [styles.column, { maxWidth: s(MAX_WIDTH) }, wide && styles.half];
  return (
    <ScrollView contentContainerStyle={[styles.split, wide && styles.wide]}>
      <View style={column}>{left}</View>
      <View style={column}>{right}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  split: { flexGrow: 1, justifyContent: 'center', padding: space.lg, gap: space.lg },
  wide: { flexDirection: 'row', alignItems: 'center' },
  column: { gap: space.md, width: '100%', alignSelf: 'center' },
  half: { flex: 1 },
});
