import type { Id, Pack } from '@/engine/types';
import { packTones, space } from '@/theme';
import { Wrap } from '@/ui/layout';
import { useResponsive } from '@/ui/responsive';
import { PackTile } from './PackTile';

export function PackGrid({ packs, selected, onPress }: { packs: Pack[]; selected?: Id[]; onPress: (pack: Pack) => void }) {
  const { s, width, isTablet, isLandscape } = useResponsive();
  const columns = isLandscape ? (width >= 700 ? 4 : 3) : isTablet ? 3 : 2;
  return (
    <Wrap gap={s(space.md)}>
      {packs.map((pack, i) => {
        const on = selected?.includes(pack.id);
        return (
          <PackTile
            key={pack.id}
            pack={pack}
            columns={columns}
            tone={packTones[i % packTones.length]!}
            selected={on}
            dimmed={!!selected && !on}
            onPress={() => onPress(pack)}
          />
        );
      })}
    </Wrap>
  );
}
