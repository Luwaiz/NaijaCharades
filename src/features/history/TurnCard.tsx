import { MODIFIERS } from '@/engine/modes';
import { playerName } from '@/engine/selectors';
import type { MatchRecord, TurnRecord } from '@/engine/types';
import { colors } from '@/theme';
import { Card } from '@/ui/Card';
import { Txt } from '@/ui/Txt';

/** One turn of a past game: who played and every word. */
export function TurnCard({ record, turn }: { record: MatchRecord; turn: TurnRecord }) {
  const side = record.config.sides.find((s) => s.id === turn.sideId);
  const holder = playerName(record, turn.holderId);
  return (
    <Card>
      <Txt variant="heading" color={colors.text}>
        {holder && holder !== side?.name ? `${holder} · ${side?.name}` : side?.name}
        {turn.modifier ? ` · ${MODIFIERS[turn.modifier].name}` : ''}
      </Txt>
      {turn.results.map((r, i) => (
        <Txt key={i} color={r.outcome === 'correct' ? colors.leaf : colors.textSoft}>
          {r.outcome === 'correct' ? '✓' : '✕'} {r.text}
        </Txt>
      ))}
    </Card>
  );
}
