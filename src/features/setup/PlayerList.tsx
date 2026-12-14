import { StyleSheet } from 'react-native';
import { LIMITS, useSetup } from '@/stores/setup';
import { colors } from '@/theme';
import { Button, IconButton } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Row } from '@/ui/layout';
import { Txt } from '@/ui/Txt';

/** Everyone for themselves: one name per player, in turn order. */
export function PlayerList() {
  const { players, set } = useSetup();
  return (
    <>
      <Txt color={colors.onInkSoft}>Players take turns in this order.</Txt>
      {players.map((player, i) => (
        <Row key={i}>
          <Field
            style={styles.fill}
            value={player}
            maxLength={16}
            placeholder={`Player ${i + 1}`}
            accessibilityLabel={`Name of player ${i + 1}`}
            onChangeText={(value) => set({ players: players.map((p, j) => (j === i ? value : p)) })}
          />
          {players.length > LIMITS.players.min && (
            <IconButton icon="trash" label="Remove player" onPress={() => set({ players: players.filter((_, j) => j !== i) })} />
          )}
        </Row>
      ))}
      {players.length < LIMITS.players.max && (
        <Button tone="ink" icon="plus" label="Add player" onPress={() => set({ players: [...players, ''] })} />
      )}
    </>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
