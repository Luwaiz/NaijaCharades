import { StyleSheet } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { playerName } from '@/engine/selectors';
import { turnPoints } from '@/engine/turn';
import type { MatchState, Side } from '@/engine/types';
import { colors } from '@/theme';
import { TrophyArt } from '@/ui/art';
import { Txt } from '@/ui/Txt';

/** The turn that earned the most points, and who played it. */
function bestTurn(match: MatchState) {
  const best = match.turns
    .map((t) => ({ turn: t, points: turnPoints(t.results, t.modifier) }))
    .sort((a, b) => b.points - a.points)[0];
  if (!best?.points) return null;
  const name = playerName(match, best.turn.holderId) || match.config.sides.find((s) => s.id === best.turn.sideId)?.name;
  return { name, points: best.points };
}

/** The winner announcement. */
export function Champions({ match, winners }: { match: MatchState; winners: Side[] }) {
  const best = bestTurn(match);
  return (
    <>
      <Animated.View entering={ZoomIn.springify()} style={styles.trophy}>
        <TrophyArt size={140} />
      </Animated.View>
      <Txt variant="label" center color={colors.marigold}>
        {winners.length > 1 ? "It's a draw" : 'Champions'}
      </Txt>
      <Animated.View entering={ZoomIn.delay(200).springify()}>
        <Txt variant="hero" center numberOfLines={2}>
          {winners.map((w) => w.name).join(' & ')}
        </Txt>
      </Animated.View>
      {best && (
        <Txt center color={colors.onInkSoft}>
          Best turn: {best.name} with {best.points} {best.points === 1 ? 'point' : 'points'}
        </Txt>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  trophy: { alignItems: 'center' },
});
