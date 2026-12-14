import { currentSide, outOfCards, standings, verdict } from '@/engine/selectors';
import { turnPoints } from '@/engine/turn';
import type { MatchState } from '@/engine/types';
import { ScoreRow } from '@/features/score/ScoreRow';
import { useMatch } from '@/stores/match';
import { colors } from '@/theme';
import { Button } from '@/ui/Button';
import { Txt } from '@/ui/Txt';
import { GameShell } from '../components/GameShell';
import { Split } from '../components/Split';

export function Scoreboard({ match, onExit }: { match: MatchState; onExit: () => void }) {
  const dispatch = useMatch((s) => s.dispatch);
  const rows = standings(match);
  const last = match.turns.at(-1);
  const won = last ? turnPoints(last.results, last.modifier) : 0;
  const next = verdict(match);
  const upNext = next.over ? null : currentSide({ ...match, suddenDeathSideIds: next.suddenDeathSideIds });
  const tied = !next.over && next.suddenDeathSideIds !== null;

  return (
    <GameShell>
      <Split
        left={
          <>
            <Txt variant="hero" center>
              {next.over ? 'E don set!' : tied ? 'Tie! Sudden death' : 'Scoreboard'}
            </Txt>
            {outOfCards(match) && (
              <Txt center color={colors.onInkSoft}>
                Every card has been played.
              </Txt>
            )}
            {upNext && (
              <Txt variant="heading" center color={colors.marigold}>
                Next up: {upNext.name}
              </Txt>
            )}
            <Button
              size="lg"
              icon={next.over ? 'trophy' : 'play'}
              label={next.over ? 'See final results' : 'Next turn'}
              onPress={() => dispatch({ type: 'NEXT_TURN' })}
            />
            {!next.over && <Button size="sm" tone="ink" label="Save and leave" onPress={onExit} />}
          </>
        }
        right={rows.map((row, i) => (
          <ScoreRow
            key={row.side.id}
            name={row.side.name}
            points={row.points}
            missed={row.missed}
            gained={row.side.id === last?.sideId ? won : 0}
            colorKey={row.side.colorKey}
            lead={i === 0 && row.points > 0}
          />
        ))}
      />
    </GameShell>
  );
}
