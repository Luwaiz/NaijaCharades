import { StyleSheet } from 'react-native';
import { colors } from '@/theme';
import { Wrap } from '@/ui/layout';
import { PressScale } from '@/ui/PressScale';
import { useResponsive } from '@/ui/responsive';
import { Txt } from '@/ui/Txt';

export function EmojiPicker({ options, value, onChange }: { options: string[]; value: string; onChange: (emoji: string) => void }) {
  const { s } = useResponsive();
  const size = { width: s(48), height: s(48), borderRadius: s(24) };
  return (
    <Wrap>
      {options.map((e) => (
        <PressScale
          key={e}
          onPress={() => onChange(e)}
          accessibilityState={{ selected: e === value }}
          style={[styles.option, size, e === value && styles.selected]}>
          <Txt style={styles.emoji}>{e}</Txt>
        </PressScale>
      ))}
    </Wrap>
  );
}

const styles = StyleSheet.create({
  option: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.inkSoft },
  selected: { backgroundColor: colors.marigold },
  emoji: { fontSize: 24, lineHeight: 32 },
});
