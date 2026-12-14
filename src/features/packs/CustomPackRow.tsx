import type { Pack } from '@/engine/types';
import { isPlayable } from '@/stores/packs';
import { IconButton } from '@/ui/Button';
import { OptionCard } from '@/ui/OptionCard';

/** One of the player's packs: tap to play it, or edit it if it is too small to play. */
export function CustomPackRow({ pack, onPlay, onEdit }: { pack: Pack; onPlay: () => void; onEdit: () => void }) {
  const playable = isPlayable(pack);
  return (
    <OptionCard
      tone="purple"
      emoji={pack.emoji}
      title={pack.name}
      subtitle={`${pack.cards.length} cards · ${playable ? 'tap to play' : 'add more to play'}`}
      onPress={playable ? onPlay : onEdit}
      trailing={<IconButton icon="edit" label={`Edit ${pack.name}`} onPress={onEdit} />}
    />
  );
}
