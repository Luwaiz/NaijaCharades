import { StyleSheet } from 'react-native';
import { colors, radius, space } from '@/theme';
import { Icon } from './Icon';
import { PressScale } from './PressScale';
import { useResponsive } from './responsive';
import { Txt } from './Txt';

export function Chip({ label, onRemove }: { label: string; onRemove?: () => void }) {
  const { s } = useResponsive();
  return (
    <PressScale onPress={onRemove} disabled={!onRemove} style={[styles.chip, { minHeight: s(36) }]} accessibilityLabel={`Remove ${label}`}>
      <Txt color={colors.text}>{label}</Txt>
      {onRemove && <Icon name="close" size={14} color={colors.text} />}
    </PressScale>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    backgroundColor: colors.creamDim,
    borderRadius: radius.pill,
    paddingHorizontal: space.md,
  },
});
