import { colors } from '@/theme';
import { Txt } from '@/ui/Txt';

/** Warns when there are no words, or too few to last the whole game. */
export function CardSupplyNotice({ available, needed }: { available: number; needed: number }) {
  if (!available) return <Txt>No words match. Pick a category, and at least one difficulty.</Txt>;
  if (available >= needed) return null;
  return (
    <Txt color={colors.marigold}>
      You have {available} cards and this game may need about {needed}. No card repeats, so it ends early if they run out. Choose fewer
      rounds, shorter turns or bigger categories to play it in full.
    </Txt>
  );
}
