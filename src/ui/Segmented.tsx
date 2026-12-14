import { StyleSheet, View } from 'react-native';
import { colors, radius, space } from '@/theme';
import { PressScale } from './PressScale';
import { useResponsive } from './responsive';
import { Txt } from './Txt';

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: T }[];
  /** An array lets several options be on at once. */
  value: T | T[];
  onChange: (value: T) => void;
}) {
  const { s } = useResponsive();
  return (
    <View style={styles.track}>
      {options.map((o) => {
        const active = Array.isArray(value) ? value.includes(o.value) : o.value === value;
        return (
          <PressScale
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityState={{ selected: active }}
            outerStyle={styles.fill}
            style={[styles.segment, { minHeight: s(44) }, active && { backgroundColor: colors.marigold }]}>
            <Txt variant="heading" color={active ? colors.text : colors.onInk} style={styles.label}>
              {o.label}
            </Txt>
          </PressScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  track: { flexDirection: 'row', backgroundColor: colors.inkSoft, borderRadius: radius.md, padding: space.xs, gap: space.xs },
  segment: { borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 16 },
});
