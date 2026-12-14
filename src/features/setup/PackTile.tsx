import { StyleSheet, View } from 'react-native';
import type { Pack } from '@/engine/types';
import { colors, radius, space, tones, type Tone } from '@/theme';
import { Icon } from '@/ui/Icon';
import { PressScale } from '@/ui/PressScale';
import { useResponsive } from '@/ui/responsive';
import { Txt } from '@/ui/Txt';
import { tileWidth } from '@/ui/tileWidth';

export function PackTile({ pack, columns, tone, selected, dimmed, onPress }: {
  pack: Pack;
  columns: number;
  tone: Tone;
  selected?: boolean;
  /** Faded, to set it apart from the chosen ones. */
  dimmed?: boolean;
  onPress: () => void;
}) {
  const t = tones[tone];
  const { s } = useResponsive();
  return (
    <PressScale
      onPress={onPress}
      accessibilityLabel={pack.name}
      accessibilityState={{ selected }}
      outerStyle={tileWidth(columns)}
      style={[styles.tile, { minHeight: s(140), backgroundColor: t.face, borderColor: selected ? colors.cream : t.lip }, dimmed && styles.dimmed]}>
      <View style={styles.top}>
        <Txt style={styles.emoji}>{pack.emoji}</Txt>
        {selected && (
          <View style={[styles.tick, { width: s(26), height: s(26), borderRadius: s(13) }]}>
            <Icon name="check" size={16} color={colors.text} />
          </View>
        )}
      </View>
      <Txt variant="heading" color={t.on} numberOfLines={2}>
        {pack.name}
      </Txt>
      <Txt color={t.on} style={styles.count}>
        {pack.cards.length} cards
      </Txt>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  tile: { borderRadius: radius.lg, borderWidth: 3, borderBottomWidth: 7, padding: space.md },
  dimmed: { opacity: 0.55 },
  top: { flexDirection: 'row', justifyContent: 'space-between', flexGrow: 1 },
  emoji: { fontSize: 36, lineHeight: 46 },
  tick: { backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center' },
  count: { fontSize: 12, opacity: 0.85 },
});
