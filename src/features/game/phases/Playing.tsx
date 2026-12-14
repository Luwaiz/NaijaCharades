import { useKeepAwake } from 'expo-keep-awake';
import { StyleSheet } from 'react-native';
import { MODIFIERS } from '@/engine/modes';
import { currentSide, liveScore } from '@/engine/selectors';
import { turnRules } from '@/engine/turn';
import type { MatchState } from '@/engine/types';
import { now as clock } from '@/services/clock';
import { useTilt } from '@/services/motion';
import { useMatch } from '@/stores/match';
import { colors, space } from '@/theme';
import { Txt } from '@/ui/Txt';
import { GameShell } from '../components/GameShell';
import { MarkFlash } from '../components/MarkFlash';
import { PlayingHeader } from '../components/PlayingHeader';
import { TapZones } from '../components/TapZones';
import { TimeBar } from '../components/TimeBar';
import { WordStage } from '../components/WordStage';
import { useLandscape } from '../hooks/useLandscape';
import { useMarking } from '../hooks/useMarking';
import { useTurnClock } from '../hooks/useTurnClock';

const WARNING_SECONDS = 10;

export function Playing({ match, endsAt }: { match: MatchState; endsAt: number }) {
  useKeepAwake();
  useLandscape();
  const dispatch = useMatch((s) => s.dispatch);
  const { seconds, stillRunning } = useTurnClock(endsAt);
  const { flash, mark } = useMarking(stillRunning);
  const { status } = useTilt(true, mark);

  const hurry = seconds <= WARNING_SECONDS;
  const side = currentSide(match);
  const turn = turnRules(match);
  const twist = turn.modifier ? MODIFIERS[turn.modifier].name : turn.difficulty?.toUpperCase();

  return (
    <GameShell plain background={hurry ? '#5C1710' : colors.ink}>
      <TimeBar endsAt={endsAt} totalMs={turn.seconds * 1000} color={hurry ? colors.coral : colors.marigold} />
      <PlayingHeader
        title={twist ? `${side.name} · ${twist}` : side.name}
        colorKey={side.colorKey}
        seconds={seconds}
        hurry={hurry}
        score={liveScore(match)}
        cardsLeft={match.deck.length - match.cursor}
        onPause={() => dispatch({ type: 'PAUSE', now: clock() })}
      />
      <WordStage word={match.deck[match.cursor]!.text} turnKey={match.cursor} />
      {hurry && (
        <Txt variant="label" color={colors.marigold} center style={styles.hurry}>
          Hurry up!
        </Txt>
      )}
      {status === 'unavailable' && <TapZones onMark={mark} />}
      {flash && <MarkFlash flash={flash} />}
    </GameShell>
  );
}

const styles = StyleSheet.create({
  hurry: { fontSize: 16, marginTop: space.md },
});
