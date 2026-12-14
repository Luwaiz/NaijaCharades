import { StyleSheet, View } from 'react-native';
import type { Rules } from '@/engine/types';
import { space } from '@/theme';
import { Segmented } from '@/ui/Segmented';
import { Txt } from '@/ui/Txt';

const num = (values: number[], suffix = '') => values.map((value) => ({ value, label: `${value}${suffix}` }));

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.group}>
      <Txt variant="label">{label}</Txt>
      {children}
    </View>
  );
}

/** Game rule pickers, shared by new-game setup and the default settings. */
export function RulesFields({ rules, onChange, roundChoices = [1, 3, 5, 7], allowTarget = true, allowSkips = true }: {
  rules: Rules;
  onChange: (rules: Rules) => void;
  roundChoices?: number[];
  allowTarget?: boolean;
  allowSkips?: boolean;
}) {
  const update = (patch: Partial<Rules>) => onChange({ ...rules, ...patch });
  // A round count picked in another mode still shows as selected.
  const rounds =
    rules.end.kind === 'rounds' ? [...new Set([...roundChoices, rules.end.rounds])].sort((a, b) => a - b) : roundChoices;
  return (
    <>
      <Group label="Time per turn">
        <Segmented
          options={num([30, 60, 90, 120], 's')}
          value={rules.turnSeconds}
          onChange={(v) => update({ turnSeconds: v as Rules['turnSeconds'] })}
        />
      </Group>
      <Group label={allowTarget ? 'Game ends after' : 'Rounds'}>
        {allowTarget && (
          <Segmented
            options={[
              { value: 'rounds', label: 'Set rounds' },
              { value: 'score', label: 'Target score' },
            ]}
            value={rules.end.kind}
            onChange={(kind) =>
              update({ end: kind === 'rounds' ? { kind: 'rounds', rounds: 3 } : { kind: 'score', target: 20 } })
            }
          />
        )}
        {rules.end.kind === 'rounds' ? (
          <Segmented options={num(rounds)} value={rules.end.rounds} onChange={(rounds) => update({ end: { kind: 'rounds', rounds } })} />
        ) : (
          <Segmented options={num([10, 20, 30, 50])} value={rules.end.target} onChange={(target) => update({ end: { kind: 'score', target } })} />
        )}
      </Group>
      {allowSkips && (
        <Group label="Skips per turn">
          <Segmented
            options={[{ value: 0, label: 'No limit' }, ...num([1, 3, 5])]}
            value={rules.missLimit ?? 0}
            onChange={(v) => update({ missLimit: v || null })}
          />
        </Group>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  group: { gap: space.sm },
});
