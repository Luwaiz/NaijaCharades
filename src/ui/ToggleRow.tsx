import { StyleSheet, Switch, View } from 'react-native';
import { colors } from '@/theme';
import { surface } from './surface';
import { Txt } from './Txt';

export function ToggleRow({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View style={[surface.card, surface.row, styles.tone]}>
      <View style={styles.fill}>
        <Txt variant="heading">{label}</Txt>
        {hint && <Txt color={colors.onInkSoft}>{hint}</Txt>}
      </View>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.leaf, false: colors.inkLine }}
        thumbColor={colors.cream}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  tone: { backgroundColor: colors.inkSoft, borderColor: colors.inkLine },
});
