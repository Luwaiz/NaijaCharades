import { useRouter } from 'expo-router';
import { MODES } from '@/engine/modes';
import { useFlow } from '@/features/setup/flow';
import { PlayerList } from '@/features/setup/PlayerList';
import { TeamList } from '@/features/setup/TeamList';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';

export default function TeamSetup() {
  const router = useRouter();
  const { mode, label, next } = useFlow('teams');
  const teamMode = MODES[mode].sides === 'teams';

  return (
    <Screen
      title={teamMode ? 'Set up teams' : "Who's playing?"}
      subtitle={label}
      footer={<Button size="lg" label="Next" onPress={() => next && router.push(next)} />}>
      {teamMode ? <TeamList /> : <PlayerList />}
    </Screen>
  );
}
