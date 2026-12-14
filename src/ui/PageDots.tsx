import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { Row } from './layout';

/** Shows how far through a set of pages the reader is. */
export function PageDots({ count, index }: { count: number; index: number }) {
  return (
    <Row style={styles.row}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.dot, i === index && styles.active]} />
      ))}
    </Row>
  );
}

const styles = StyleSheet.create({
  row: { justifyContent: 'center', alignItems: 'stretch' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.inkLine },
  active: { width: 28, backgroundColor: colors.marigold },
});
