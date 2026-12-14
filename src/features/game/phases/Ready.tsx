import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BUILTIN_PACKS } from '@/content';
import { MODES } from '@/engine/modes';
import { currentHolderId, currentSide, playerName, roundNumber } from '@/engine/selectors';
import { turnRules } from '@/engine/turn';
import type { MatchState } from '@/engine/types';
import { now } from '@/services/clock';
import { useMatch } from '@/stores/match';
import { colors, sideColors } from '@/theme';
import { Drum, ForeheadArt } from '@/ui/art';
import { Button } from '@/ui/Button';
import { Txt } from '@/ui/Txt';
import { Countdown } from '../components/Countdown';
import { GameShell } from '../components/GameShell';
import { Split } from '../components/Split';
import { TurnBrief } from '../components/TurnBrief';

export function Ready({ match, held, onExit }: { match: MatchState; held: boolean; onExit: () => void }) {
  const [counting, setCounting] = useState(false);
  const dispatch = useMatch((s) => s.dispatch);
  const [start] = useState(() => () => dispatch({ type: 'START_TURN', now: now() }));
  const { holder: style, name: modeName, sides } = MODES[match.config.mode];
  if (counting) return <Countdown holder={style} held={held} onDone={start} />;

  const side = currentSide(match);
  const holder = playerName(match, currentHolderId(match));
  const acting = style === 'actor';
  const instruction = acting
    ? 'your turn to act!'
    : holder
      ? `${holder} holds the phone`
      : sides === 'players'
        ? 'your turn to guess!'
        : 'Choose who holds the phone';
  // Modes that pick categories at random say which ones came up.
  const surprise =
    match.config.mode === 'quick' || match.config.mode === 'party'
      ? BUILTIN_PACKS.filter((p) => match.config.packIds.includes(p.id)).map((p) => `${p.emoji} ${p.name}`)
      : [];

  return (
    <GameShell background={sideColors(side.colorKey).lip}>
      <Split
        left={
          <>
            <Txt variant="label" center>
              {modeName} · {match.suddenDeathSideIds ? 'Sudden death' : `Round ${roundNumber(match)}`}
            </Txt>
            <Txt variant="hero" center numberOfLines={2}>
              {side.name}
            </Txt>
            <Txt variant="heading" center>
              {instruction}
            </Txt>
            <View style={styles.art}>{acting ? <Drum size={130} /> : <ForeheadArt size={130} />}</View>
          </>
        }
        right={
          <>
            <TurnBrief rules={turnRules(match)} />
            <Txt center>
              {acting ? 'Look at the phone and act. Everyone else guesses.' : 'The rest of the team acts it out.'} No speaking or
              spelling!
            </Txt>
            <Txt center>Tilt down for correct, up to skip. There is no going back.</Txt>
            {surprise.length > 0 && (
              <Txt center color={colors.marigold}>
                {surprise.join(' · ')}
              </Txt>
            )}
            <Button size="lg" icon="play" label="I'm ready" onPress={() => setCounting(true)} />
            <Button size="sm" tone="ink" label="Save and leave" onPress={onExit} />
          </>
        }
      />
    </GameShell>
  );
}

const styles = StyleSheet.create({
  art: { alignItems: 'center' },
});
