import { StyleSheet } from 'react-native';
import type { Mode } from '@/engine/modes';
import { space, tones, type Tone } from '@/theme';
import { PressScale } from '@/ui/PressScale';
import { Txt } from '@/ui/Txt';
import { tileWidth } from '@/ui/tileWidth';

export function ModeTile({ mode, tone, columns, onPress }: { mode: Mode; tone: Tone; columns: number; onPress: () => void }) {
  const t = tones[tone];
  return (
    <PressScale
      onPress={onPress}
      accessibilityLabel={mode.name}
      outerStyle={tileWidth(columns)}
      style={[styles.tile, { backgroundColor: t.face, borderColor: t.lip }]}>
      <Txt style={styles.emoji}>{mode.emoji}</Txt>
      <Txt variant="heading" color={t.on} style={styles.name}>
        {mode.name}
      </Txt>
      <Txt color={t.on} style={styles.tagline}>
        {mode.tagline}
      </Txt>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  tile: { flexGrow: 1, borderRadius: 22, borderWidth: 2, borderBottomWidth: 6, padding: space.md },
  emoji: { fontSize: 30, lineHeight: 40 },
  name: { fontSize: 17 },
  tagline: { fontSize: 12, opacity: 0.85 },
});
