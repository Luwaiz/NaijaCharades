import { createContext, useContext } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { radius, space, tones, type Tone } from '@/theme';
import { Icon, type IconName } from './Icon';
import { PressScale } from './PressScale';
import { useResponsive } from './responsive';
import { Txt } from './Txt';

const HEIGHTS = { sm: 44, md: 56, lg: 72 };

/** Set where height is precious, so large buttons take less of it. */
export const CompactButtons = createContext(false);

export function Button({
  label,
  onPress,
  tone = 'marigold',
  icon,
  size = 'md',
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  tone?: Tone;
  icon?: IconName;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = tones[tone];
  const { s } = useResponsive();
  const compact = useContext(CompactButtons);
  const height = compact && size === 'lg' ? HEIGHTS.md : HEIGHTS[size];
  return (
    <PressScale onPress={onPress} disabled={disabled} outerStyle={style} accessibilityLabel={label}>
      <View style={[styles.lip, { backgroundColor: t.lip }]}>
        <View style={[styles.face, { minHeight: s(height), backgroundColor: t.face }]}>
          {icon && <Icon name={icon} color={t.on} size={size === 'lg' ? 28 : 20} />}
          <Txt variant="heading" color={t.on} style={size === 'lg' && { fontSize: 24 }} numberOfLines={1}>
            {label}
          </Txt>
        </View>
      </View>
    </PressScale>
  );
}

export function IconButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  const { s } = useResponsive();
  return (
    <PressScale onPress={onPress} accessibilityLabel={label} style={[styles.icon, { width: s(48), height: s(48) }]} hitSlop={6}>
      <Icon name={icon} />
    </PressScale>
  );
}

const styles = StyleSheet.create({
  lip: { borderRadius: radius.md, paddingBottom: 5 },
  face: {
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    paddingHorizontal: space.lg,
  },
  icon: {
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,245,225,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
