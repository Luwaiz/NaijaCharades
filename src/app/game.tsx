import { Redirect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useLeaveGame } from '@/features/game/hooks/useLeaveGame';
import { PhaseView } from '@/features/game/PhaseView';
import { useMatch } from '@/stores/match';
import { colors } from '@/theme';
import { Dialog } from '@/ui/Dialog';

/** The only match screen: it renders whatever phase the engine is in. */
export default function Game() {
  const match = useMatch((s) => s.match);
  const { asking, leaving, stay, leave, discard } = useLeaveGame(match?.phase);

  if (!match) return leaving ? null : <Redirect href="/" />;

  return (
    <>
      <StatusBar hidden />
      <Animated.View key={`${match.id}-${match.turnIndex}-${match.phase.name}`} entering={FadeIn.duration(180)} style={styles.screen}>
        <PhaseView match={match} held={asking} onLeave={leave} onDiscard={discard} />
      </Animated.View>
      <Dialog
        visible={asking}
        title="Leave the game?"
        message="It is saved. You can resume it from the home screen."
        confirmLabel="Leave"
        onConfirm={leave}
        onCancel={stay}
      />
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ink },
});
