import { colors } from '@/theme';
import { Txt } from '@/ui/Txt';

/** How many packs are in the mix, and what to do once it is full. */
export function SelectionSummary({ chosen, max }: { chosen: number; max: number }) {
  const full = chosen >= max;
  return (
    <Txt center color={full ? colors.marigold : colors.onInkSoft}>
      {full ? `${chosen} of ${max} picked. Tap one to remove it before adding another.` : `${chosen} of ${max} picked. Their words are mixed.`}
    </Txt>
  );
}
