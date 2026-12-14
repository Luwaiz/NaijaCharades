import { useEffect } from 'react';
import { currentSide, outOfCards } from '@/engine/selectors';
import { turnPoints, turnRules } from '@/engine/turn';
import type { MatchState } from '@/engine/types';
import { feedback } from '@/services/feedback';
import { useMatch } from '@/stores/match';
import { colors } from '@/theme';
import { Button } from '@/ui/Button';
import { StatRow } from '@/ui/StatTile';
import { Txt } from '@/ui/Txt';
import { GameShell } from '../components/GameShell';
import { ResultRow } from '../components/ResultRow';
import { Split } from '../components/Split';

export function Review({ match }: { match: MatchState }) {
  const dispatch = useMatch((s) => s.dispatch);
  const results = match.currentResults;
  const correct = results.filter((r) => r.outcome === 'correct').length;
  const points = turnPoints(results, turnRules(match).modifier);
  const stats = [
    { label: 'Correct', value: correct },
    { label: 'Missed', value: results.length - correct },
    ...(points !== correct ? [{ label: 'Points', value: points }] : []),
  ];

  useEffect(() => {
    feedback.timeUp();
  }, []);

  return (
    <GameShell>
      <Split
        left={
          <>
            <Txt variant="hero" center>
              {outOfCards(match) ? 'Cards don finish!' : 'Time don finish!'}
            </Txt>
            <Txt center color={colors.onInkSoft}>
              Words played by {currentSide(match).name}
            </Txt>
            <StatRow stats={stats} />
            <Button size="lg" icon="check" label="Confirm" onPress={() => dispatch({ type: 'CONFIRM_TURN' })} />
          </>
        }
        right={results.map((r, i) => (
          <ResultRow key={`${r.cardId}-${i}`} result={r} index={i} />
        ))}
      />
    </GameShell>
  );
}
