import { StyleSheet, View } from 'react-native';
import type { ColorKey } from '@/engine/types';
import { colors, sideColors, space } from '@/theme';
import { Row } from '@/ui/layout';
import { CountUp } from '@/ui/motion';
import { Txt } from '@/ui/Txt';

export function ScoreRow({ name, points, missed, colorKey, lead, gained = 0, countOnly }: {
  name: string;
  points: number;
  missed: number;
  colorKey: ColorKey;
  lead?: boolean;
  /** Points just won: the total counts up to show them. */
  gained?: number;
  /** Count up without the "+N" badge. */
  countOnly?: boolean;
}) {
  return (
    <Row gap={space.md} style={[styles.row, lead && { borderColor: colors.marigold }]}>
      <View style={[styles.dot, { backgroundColor: sideColors(colorKey).face }]} />
      <Txt variant="heading" style={styles.name} numberOfLines={2}>
        {name}
      </Txt>
      <Txt color={colors.onInkSoft}>{missed} missed</Txt>
      {gained > 0 && !countOnly && (
        <Txt variant="heading" color={colors.leaf}>
          +{gained}
        </Txt>
      )}
      <CountUp variant="title" color={colors.marigold} from={points - gained} to={points} />
    </Row>
  );
}

const styles = StyleSheet.create({
  name: { flex: 1 },
  row: {
    backgroundColor: colors.inkSoft,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
  },
  dot: { width: 14, height: 14, borderRadius: 7 },
});
