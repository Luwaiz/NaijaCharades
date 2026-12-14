import { MODES } from '@/engine/modes';
import type { ModeId } from '@/engine/types';
import { space, type Tone } from '@/theme';
import { Wrap } from '@/ui/layout';
import { useResponsive } from '@/ui/responsive';
import { ModeTile } from './ModeTile';

// Classic is not here: it is the home screen's main button.
const TILES: [ModeId, Tone][] = [
  ['quick', 'coral'],
  ['party', 'purple'],
  ['everyone', 'leaf'],
  ['category', 'blue'],
  ['difficulty', 'coral'],
  ['custom', 'purple'],
];

export function ModeGrid({ columns, onSelect }: { columns: number; onSelect: (mode: ModeId) => void }) {
  const { s } = useResponsive();
  return (
    <Wrap gap={s(space.md)}>
      {TILES.map(([id, tone]) => (
        <ModeTile key={id} columns={columns} mode={MODES[id]} tone={tone} onPress={() => onSelect(id)} />
      ))}
    </Wrap>
  );
}
