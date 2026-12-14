import { Redirect, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import type { ModeId } from '@/engine/types';
import { Brand } from '@/features/home/Brand';
import { ModeGrid } from '@/features/home/ModeGrid';
import { useStartMatch } from '@/features/setup/useStartMatch';
import { quickConfig } from '@/stores/config';
import { useMatch } from '@/stores/match';
import { useSettings } from '@/stores/settings';
import { space } from '@/theme';
import { Button, IconButton } from '@/ui/Button';
import { Row } from '@/ui/layout';
import { useResponsive } from '@/ui/responsive';
import { Screen } from '@/ui/Screen';
import { Txt } from '@/ui/Txt';

export default function Home() {
  const router = useRouter();
  const onboarded = useSettings((s) => s.onboarded);
  const resumable = useMatch((s) => !!s.match && s.match.phase.name !== 'finished');
  const { request, dialog } = useStartMatch();
  const { s, isTablet, isLandscape } = useResponsive();

  if (!onboarded) return <Redirect href="/onboarding" />;

  const open = (modeId: ModeId) =>
    modeId === 'quick' ? request(quickConfig()) : router.push({ pathname: '/mode/[modeId]', params: { modeId } });

  // Held sideways, the menu sits beside the modes, so more is in view at once.
  const sideBySide = isLandscape;
  const menu = { gap: s(space.md) };

  const play = (
    <Animated.View entering={FadeInDown.delay(100)} style={menu}>
      {resumable && <Button tone="leaf" icon="play" label="Resume game" onPress={() => router.push('/game')} />}
      <Button size="lg" icon="play" label="Play Game" onPress={() => open('classic')} />
    </Animated.View>
  );
  const modes = (
    <Animated.View entering={FadeInDown.delay(100)} style={menu}>
      <Txt variant="label">More ways to play</Txt>
      <ModeGrid columns={isTablet && !isLandscape ? 3 : 2} onSelect={open} />
    </Animated.View>
  );
  const links = (
    <Animated.View entering={FadeInDown.delay(100)} style={menu}>
      <Button tone="cream" icon="grid" label="Categories" onPress={() => router.push('/categories')} />
      <Button tone="cream" icon="trophy" label="Leaderboard" onPress={() => router.push('/leaderboard')} />
      <Button tone="cream" icon="edit" label="My word packs" onPress={() => router.push('/packs')} />
    </Animated.View>
  );

  return (
    <Screen
      back={false}
      wide
      right={
        <Row>
          <IconButton icon="history" label="Game history" onPress={() => router.push('/history')} />
          <IconButton icon="gear" label="Settings" onPress={() => router.push('/settings')} />
        </Row>
      }>
      {sideBySide ? (
        <Row gap={s(space.xl)} style={styles.columns}>
          <View style={[styles.column, menu]}>
            <Brand />
            {play}
            {links}
          </View>
          <View style={styles.column}>{modes}</View>
        </Row>
      ) : (
        <>
          <Brand />
          <View style={menu}>
            {play}
            {modes}
            {links}
          </View>
        </>
      )}
      {dialog}
    </Screen>
  );
}

const styles = StyleSheet.create({
  columns: { flexGrow: 1, alignItems: 'flex-start' },
  column: { flex: 1 },
});
