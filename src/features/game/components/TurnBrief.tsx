import { MODIFIERS } from '@/engine/modes';
import type { TurnRules } from '@/engine/turn';
import { colors } from '@/theme';
import { Card } from '@/ui/Card';
import { Txt } from '@/ui/Txt';

/** Announces what is special about the coming turn, if anything. */
export function TurnBrief({ rules: { modifier, difficulty, seconds } }: { rules: TurnRules }) {
  if (!modifier && !difficulty) return null;
  return (
    <Card tone="marigold">
      <Txt variant="heading" center color={colors.text}>
        {modifier ? MODIFIERS[modifier].name : `${difficulty![0]!.toUpperCase()}${difficulty!.slice(1)} words`}
      </Txt>
      {modifier && (
        <Txt center color={colors.text}>
          {MODIFIERS[modifier].rule}
          {modifier === 'speed' && ` ${seconds} seconds.`}
        </Txt>
      )}
    </Card>
  );
}
