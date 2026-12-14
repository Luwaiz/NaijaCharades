import { StyleSheet } from 'react-native';
import { colors, space } from '@/theme';
import { Card } from '@/ui/Card';
import { Row } from '@/ui/layout';
import { Txt } from '@/ui/Txt';

const MEDALS = ['🥇', '🥈', '🥉'];

export function LeaderRow({ place, name, wins }: { place: number; name: string; wins: number }) {
  return (
    <Card tone={place === 1 ? 'marigold' : 'cream'}>
      <Row gap={space.md}>
        <Txt variant="title" color={colors.text}>
          {MEDALS[place - 1] ?? place}
        </Txt>
        <Txt variant="heading" color={colors.text} style={styles.name}>
          {name}
        </Txt>
        <Txt variant="heading" color={colors.text}>
          {wins} {wins === 1 ? 'win' : 'wins'}
        </Txt>
      </Row>
    </Card>
  );
}

const styles = StyleSheet.create({ name: { flex: 1 } });
