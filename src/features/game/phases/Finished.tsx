import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { standings } from '@/engine/selectors';
import type { MatchState } from '@/engine/types';
import { ScoreRow } from '@/features/score/ScoreRow';
import { feedback } from '@/services/feedback';
import { useMatch } from '@/stores/match';
import { replayConfig } from '@/stores/config';
import { useNotices } from '@/stores/notices';
import { space } from '@/theme';
import { Button } from '@/ui/Button';
import { Confetti } from '@/ui/Confetti';
import { useReducedMotion } from '@/ui/useReducedMotion';
import { Champions } from '../components/Champions';
import { GameShell } from '../components/GameShell';
import { Split } from '../components/Split';
import { WinnerSuspense } from '../components/WinnerSuspense';

export function Finished({ match, winnerSideIds, onHome }: { match: MatchState; winnerSideIds: string[]; onHome: () => void }) {
  const start = useMatch((s) => s.start);
  const reduced = useReducedMotion();
  const [revealed, setRevealed] = useState(reduced);
  const [reveal] = useState(() => () => setRevealed(true));
  const winners = match.config.sides.filter((s) => winnerSideIds.includes(s.id));

  useEffect(() => {
    if (revealed) feedback.win();
  }, [revealed]);

  const playAgain = () => {
    if (!start(replayConfig(match.config))) {
      useNotices.getState().show('The words for this game have been deleted. Set up a new one from Home.');
    }
  };

  if (!revealed) return <WinnerSuspense onReveal={reveal} />;

  return (
    <GameShell>
      <Split
        left={<Champions match={match} winners={winners} />}
        right={
          <View style={styles.results}>
            {standings(match).map((row, i) => (
              <Animated.View key={row.side.id} entering={FadeInDown.delay(350 + i * 150)}>
                <ScoreRow
                  name={row.side.name}
                  points={row.points}
                  missed={row.missed}
                  gained={row.points}
                  countOnly
                  colorKey={row.side.colorKey}
                  lead={winnerSideIds.includes(row.side.id)}
                />
              </Animated.View>
            ))}
            <Button size="lg" icon="play" label="Play again" onPress={playAgain} />
            <Button tone="cream" label="Home" onPress={onHome} />
          </View>
        }
      />
      <Confetti />
    </GameShell>
  );
}

const styles = StyleSheet.create({
  results: { gap: space.md },
});
