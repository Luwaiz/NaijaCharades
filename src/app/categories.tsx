import { PackGrid } from '@/features/setup/PackGrid';
import { usePlayCategory } from '@/features/setup/usePlayCategory';
import { usePlayablePacks } from '@/stores/packs';
import { Screen } from '@/ui/Screen';

export default function Categories() {
  const packs = usePlayablePacks();
  const play = usePlayCategory();
  return (
    <Screen wide title="Categories" subtitle="Tap one to play a Category Challenge">
      <PackGrid packs={packs} onPress={(pack) => play(pack.id)} />
    </Screen>
  );
}
