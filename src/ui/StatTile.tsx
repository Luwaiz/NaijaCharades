import { StyleSheet, View } from 'react-native';
import { colors, radius, space } from '@/theme';
import { Row } from './layout';
import { Txt } from './Txt';

function StatTile({ value, label }: { value: string | number; label: string }) {
  return (
    <View style={styles.tile}>
      <Txt variant="title" color={colors.marigold}>
        {value}
      </Txt>
      <Txt variant="label" color={colors.onInkSoft} center>
        {label}
      </Txt>
    </View>
  );
}

/** A line of equal-width numbers. */
export function StatRow({ stats }: { stats: { label: string; value: string | number }[] }) {
  return (
    <Row gap={space.md} style={styles.row}>
      {stats.map((stat) => (
        <StatTile key={stat.label} {...stat} />
      ))}
    </Row>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'stretch' },
  tile: {
    flexGrow: 1,
    flexBasis: '30%',
    backgroundColor: colors.inkSoft,
    borderRadius: radius.md,
    padding: space.md,
    alignItems: 'center',
  },
});
