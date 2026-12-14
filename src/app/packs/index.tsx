import { useRouter } from 'expo-router';
import { CustomPackRow } from '@/features/packs/CustomPackRow';
import { usePlayCategory } from '@/features/setup/usePlayCategory';
import { PACK_LIMITS, usePacks } from '@/stores/packs';
import { ForeheadArt } from '@/ui/art';
import { Button } from '@/ui/Button';
import { EmptyState } from '@/ui/EmptyState';
import { Screen } from '@/ui/Screen';

export default function Packs() {
  const router = useRouter();
  const custom = usePacks((s) => s.custom);
  const play = usePlayCategory();
  const edit = (packId: string) => router.push({ pathname: '/packs/[packId]', params: { packId } });
  return (
    <Screen
      title="My word packs"
      subtitle="Play with your own words"
      footer={
        <Button size="lg" icon="plus" label="New word pack" disabled={custom.length >= PACK_LIMITS.packs} onPress={() => edit('new')} />
      }>
      {custom.length === 0 && (
        <EmptyState
          art={<ForeheadArt size={170} />}
          title="No word packs yet"
          message="Make a pack of inside jokes, family names or office wahala."
        />
      )}
      {custom.map((pack) => (
        <CustomPackRow key={pack.id} pack={pack} onPlay={() => play(pack.id)} onEdit={() => edit(pack.id)} />
      ))}
    </Screen>
  );
}
