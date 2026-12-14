import { StyleSheet } from 'react-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { stepHref } from '@/features/setup/flow';
import { MODES, MODIFIERS } from '@/engine/modes';
import type { ModeId } from '@/engine/types';
import { useSetup } from '@/stores/setup';
import { colors } from '@/theme';
import { BulletList } from '@/ui/BulletList';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { useResponsive } from '@/ui/responsive';
import { Screen } from '@/ui/Screen';
import { Txt } from '@/ui/Txt';

/** The rules of one mode, before setting it up. */
export default function ModeIntro() {
  const router = useRouter();
  const { isShort } = useResponsive();
  const { modeId } = useLocalSearchParams<{ modeId: ModeId }>();
  const mode = Object.hasOwn(MODES, modeId) ? MODES[modeId] : undefined;
  const first = mode?.steps[0];
  if (!mode || !first) return <Redirect href="/" />;

  return (
    <Screen
      title={mode.name}
      subtitle={mode.tagline}
      footer={
        <Button
          size="lg"
          icon="play"
          label="Set up game"
          onPress={() => {
            useSetup.getState().set({ mode: mode.id });
            router.push(stepHref(first));
          }}
        />
      }>
      {!isShort && (
        <Txt center style={styles.emoji}>
          {mode.emoji}
        </Txt>
      )}
      <Card>
        <BulletList items={mode.howItWorks} />
      </Card>
      {mode.id === 'party' && (
        <Card tone="marigold">
          <Txt variant="heading" color={colors.text}>
            The twists
          </Txt>
          {Object.values(MODIFIERS).map((m) => (
            <Txt key={m.name} color={colors.text}>
              {m.name}: {m.rule}
            </Txt>
          ))}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  emoji: { fontSize: 80, lineHeight: 100 },
});
