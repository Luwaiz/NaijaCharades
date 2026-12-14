import { StyleSheet, View } from 'react-native';
import type { ColorKey } from '@/engine/types';
import { colors, radius, sideColors, space } from '@/theme';
import { IconButton } from '@/ui/Button';
import { Row } from '@/ui/layout';
import { Bump } from '@/ui/motion';
import { useResponsive } from '@/ui/responsive';
import { Txt } from '@/ui/Txt';

/** Top bar of a turn: pause, whose turn it is, time, score and cards left. */
export function PlayingHeader({ title, colorKey, seconds, hurry, score, cardsLeft, onPause }: {
  title: string;
  colorKey: ColorKey;
  seconds: number;
  hurry: boolean;
  score: number;
  cardsLeft: number;
  onPause: () => void;
}) {
  const tone = sideColors(colorKey);
  const { s } = useResponsive();
  return (
    <Row gap={space.md} style={styles.bar}>
      <IconButton icon="pause" label="Pause" onPress={onPause} />
      <View style={[styles.team, { backgroundColor: tone.face }]}>
        <Txt variant="heading" color={tone.on} numberOfLines={1}>
          {title}
        </Txt>
      </View>
      <Bump value={hurry ? seconds : null}>
        <View style={[styles.timer, { minWidth: s(80) }, hurry && { backgroundColor: colors.coral }]} accessibilityLabel={`${seconds} seconds left`}>
          <Txt variant="title" color={hurry ? colors.white : colors.text} style={styles.seconds}>
            {seconds}
          </Txt>
        </View>
      </Bump>
      <View style={[styles.stat, { minWidth: s(48) }]}>
        <Bump value={score}>
          <Txt variant="title" color={colors.marigold}>
            {score}
          </Txt>
        </Bump>
        <Txt variant="label">Score</Txt>
      </View>
      <View style={[styles.stat, { minWidth: s(48) }]}>
        <Txt variant="title">{cardsLeft}</Txt>
        <Txt variant="label">Left</Txt>
      </View>
    </Row>
  );
}

const styles = StyleSheet.create({
  bar: { paddingHorizontal: space.lg, paddingTop: space.sm },
  team: { flex: 1, borderRadius: radius.pill, paddingHorizontal: space.lg, paddingVertical: space.sm },
  timer: { alignItems: 'center', backgroundColor: colors.cream, borderRadius: radius.md, paddingHorizontal: space.md },
  seconds: { fontSize: 36, lineHeight: 42 },
  stat: { alignItems: 'center' },
});
