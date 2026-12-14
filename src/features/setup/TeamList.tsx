import { COLORS } from '@/stores/config';
import { LIMITS, useSetup } from '@/stores/setup';
import { Button } from '@/ui/Button';
import { TeamCard } from './TeamCard';

export function TeamList() {
  const { teams, set } = useSetup();
  return (
    <>
      {teams.map((team, i) => (
        <TeamCard
          key={i}
          number={i + 1}
          colorKey={COLORS[i]!}
          team={team}
          onChange={(changed) => set({ teams: teams.map((x, j) => (j === i ? changed : x)) })}
          onRemove={teams.length > LIMITS.teams.min ? () => set({ teams: teams.filter((_, j) => j !== i) }) : undefined}
        />
      ))}
      {teams.length < LIMITS.teams.max && (
        <Button
          tone="ink"
          icon="plus"
          label="Add team"
          onPress={() => set({ teams: [...teams, { name: `Team ${teams.length + 1}`, players: [] }] })}
        />
      )}
    </>
  );
}
