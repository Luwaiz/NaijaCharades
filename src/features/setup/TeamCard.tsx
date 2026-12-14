import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { ColorKey } from '@/engine/types';
import type { DraftTeam } from '@/stores/setup';
import { radius, sideColors, space } from '@/theme';
import { IconButton } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { Field } from '@/ui/Field';
import { Row, Wrap } from '@/ui/layout';
import { NameAdder } from './NameAdder';

const MAX_MEMBERS = 12;

export function TeamCard({ team, number, colorKey, onChange, onRemove }: {
  team: DraftTeam;
  number: number;
  colorKey: ColorKey;
  onChange: (team: DraftTeam) => void;
  onRemove?: () => void;
}) {
  const [name, setName] = useState('');
  const tone = sideColors(colorKey);
  const add = () => {
    if (!name.trim() || team.players.length >= MAX_MEMBERS) return;
    onChange({ ...team, players: [...team.players, name.trim()] });
    setName('');
  };
  return (
    <View style={[styles.card, { backgroundColor: tone.face, borderColor: tone.lip }]}>
      <Row>
        <Field
          style={styles.fill}
          value={team.name}
          maxLength={24}
          accessibilityLabel={`Name of team ${number}`}
          placeholder={`Team ${number}`}
          onChangeText={(value) => onChange({ ...team, name: value })}
        />
        {onRemove && <IconButton icon="trash" label="Remove team" onPress={onRemove} />}
      </Row>
      {team.players.length > 0 && (
        <Wrap>
          {team.players.map((p, i) => (
            <Chip key={`${p}-${i}`} label={p} onRemove={() => onChange({ ...team, players: team.players.filter((_, j) => j !== i) })} />
          ))}
        </Wrap>
      )}
      <NameAdder value={name} onChange={setName} onAdd={add} placeholder="Add player (optional)" maxLength={16} label="Add player" />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, borderBottomWidth: 6, borderWidth: 2, padding: space.md, gap: space.md },
  fill: { flex: 1 },
});
