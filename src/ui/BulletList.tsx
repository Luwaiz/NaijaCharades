import { StyleSheet } from 'react-native';
import { colors } from '@/theme';
import { Row } from './layout';
import { Txt } from './Txt';

export function BulletList({ items, color = colors.text }: { items: string[]; color?: string }) {
  return items.map((item) => (
    <Row key={item} style={styles.row}>
      <Txt color={color}>•</Txt>
      <Txt color={color} style={styles.text}>
        {item}
      </Txt>
    </Row>
  ));
}

const styles = StyleSheet.create({
  row: { alignItems: 'flex-start' },
  text: { flex: 1 },
});
