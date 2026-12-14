import { StyleSheet, View } from 'react-native';
import { colors, tones, type Tone } from '@/theme';
import { Icon, type IconName } from './Icon';
import { PressScale } from './PressScale';
import { surface } from './surface';
import { Txt } from './Txt';

/** A large selectable row: mode cards, menu links, pack rows. */
export function OptionCard({
  title,
  subtitle,
  emoji,
  icon,
  tone = 'ink',
  selected,
  onPress,
  trailing,
}: {
  title: string;
  subtitle?: string;
  emoji?: string;
  icon?: IconName;
  tone?: Tone;
  selected?: boolean;
  onPress: () => void;
  trailing?: React.ReactNode;
}) {
  const t = tones[tone];
  return (
    <PressScale
      onPress={onPress}
      accessibilityState={{ selected }}
      style={[surface.card, surface.row, { backgroundColor: t.face, borderColor: selected ? colors.cream : t.lip }]}>
      {emoji ? <Txt style={styles.emoji}>{emoji}</Txt> : icon && <Icon name={icon} color={t.on} size={30} />}
      <View style={styles.fill}>
        <Txt variant="heading" color={t.on}>
          {title}
        </Txt>
        {subtitle && (
          <Txt color={t.on} style={styles.subtitle}>
            {subtitle}
          </Txt>
        )}
      </View>
      {selected && <Icon name="check" color={t.on} />}
      {trailing}
    </PressScale>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  emoji: { fontSize: 34, lineHeight: 42 },
  subtitle: { opacity: 0.85 },
});
