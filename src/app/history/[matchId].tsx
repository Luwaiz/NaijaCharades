import { Redirect, useLocalSearchParams } from 'expo-router';
import { standings } from '@/engine/selectors';
import { formatDate, resultTitle } from '@/features/format';
import { TurnCard } from '@/features/history/TurnCard';
import { ScoreRow } from '@/features/score/ScoreRow';
import { useHistory } from '@/stores/history';
import { Screen } from '@/ui/Screen';
import { Txt } from '@/ui/Txt';

export default function MatchDetail() {
  const { matchId } = useLocalSearchParams<{ matchId: string }>();
  const record = useHistory((s) => s.records.find((r) => r.id === matchId));
  if (!record) return <Redirect href="/history" />;
  return (
    <Screen title={resultTitle(record)} subtitle={formatDate(record.finishedAt)}>
      {standings(record).map((row) => (
        <ScoreRow
          key={row.side.id}
          name={row.side.name}
          points={row.points}
          missed={row.missed}
          colorKey={row.side.colorKey}
          lead={record.winnerSideIds.includes(row.side.id)}
        />
      ))}
      <Txt variant="label">Turn by turn</Txt>
      {record.turns.map((turn) => (
        <TurnCard key={turn.turnIndex} record={record} turn={turn} />
      ))}
    </Screen>
  );
}
