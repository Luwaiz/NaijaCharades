import { LeaderRow } from '@/features/leaderboard/LeaderRow';
import { useHistory } from '@/stores/history';
import { colors } from '@/theme';
import { TrophyArt } from '@/ui/art';
import { EmptyState } from '@/ui/EmptyState';
import { Screen } from '@/ui/Screen';
import { Txt } from '@/ui/Txt';

export default function Leaderboard() {
  const stats = useHistory((s) => s.stats);
  const rows = Object.entries(stats.winsByName)
    .map(([name, wins]) => ({ name, wins }))
    .sort((a, b) => b.wins - a.wins);

  return (
    <Screen title="Leaderboard" subtitle="Who sabi pass?">
      {rows.length === 0 ? (
        <EmptyState art={<TrophyArt size={150} />} title="No champions yet" message="Finish a game to put a name here." />
      ) : (
        <>
          {rows.map((row, i) => (
            <LeaderRow key={row.name} place={i + 1} name={row.name} wins={row.wins} />
          ))}
          {stats.bestTurn && (
            <Txt center color={colors.onInkSoft}>
              Record turn: {stats.bestTurn.playerName} with {stats.bestTurn.correct} correct
            </Txt>
          )}
        </>
      )}
    </Screen>
  );
}
