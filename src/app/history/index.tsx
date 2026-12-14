import { useRouter } from 'expo-router';
import { formatDate, resultTitle } from '@/features/format';
import { MODES } from '@/engine/modes';
import { standings } from '@/engine/selectors';
import { useHistory } from '@/stores/history';
import { TrophyArt } from '@/ui/art';
import { Button } from '@/ui/Button';
import { EmptyState } from '@/ui/EmptyState';
import { OptionCard } from '@/ui/OptionCard';
import { StatRow } from '@/ui/StatTile';
import { Screen } from '@/ui/Screen';

export default function History() {
  const router = useRouter();
  const { records, stats } = useHistory();
  return (
    <Screen title="Game history">
      <StatRow
        stats={[
          { label: 'Games', value: stats.matchesPlayed },
          { label: 'Correct', value: stats.cardsGuessed },
          { label: 'Missed', value: stats.cardsMissed },
        ]}
      />
      {records.length === 0 && (
        <EmptyState art={<TrophyArt size={130} />} title="No games yet" message="Gather your people and play one.">
          <Button icon="play" label="Play Game" onPress={() => router.push({ pathname: '/mode/[modeId]', params: { modeId: 'classic' } })} />
        </EmptyState>
      )}
      {records.map((r) => (
        <OptionCard
          key={r.id}
          icon="trophy"
          title={resultTitle(r)}
          subtitle={`${formatDate(r.finishedAt)} · ${MODES[r.config.mode]?.name ?? 'Classic'} · ${standings(r).map((s) => s.points).join(' – ')}`}
          onPress={() => router.push({ pathname: '/history/[matchId]', params: { matchId: r.id } })}
        />
      ))}
    </Screen>
  );
}
