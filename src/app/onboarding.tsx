import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { useSettings } from '@/stores/settings';
import { colors, space } from '@/theme';
import { Drum, ForeheadArt, TrophyArt } from '@/ui/art';
import { Button } from '@/ui/Button';
import { Row } from '@/ui/layout';
import { PageDots } from '@/ui/PageDots';
import { useResponsive } from '@/ui/responsive';
import { Screen } from '@/ui/Screen';
import { Txt } from '@/ui/Txt';

const pages = [
  { Art: Drum, title: 'Oya, gather round!', body: 'A Naija party game for one phone and plenty people. No account, no internet.' },
  { Art: ForeheadArt, title: 'Phone for forehead', body: 'You guess. Your people act it out, without saying or spelling the word.' },
  { Art: TrophyArt, title: 'Tilt to score', body: 'Tilt down when you get it. Tilt up to skip. Most correct cards wins.' },
];

export default function Onboarding() {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const { height, scale, isShort } = useResponsive();
  // Smaller on a short screen, so the words stay visible.
  const artSize = Math.min(240, (height * 0.3) / scale);
  const page = pages[index]!;
  const last = index === pages.length - 1;
  const finish = () => {
    useSettings.getState().set({ onboarded: true });
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };
  const next = <Button size="lg" label={last ? "Let's play" : 'Next'} onPress={last ? finish : () => setIndex(index + 1)} />;
  const skip = <Button size="sm" tone="ink" label="Skip" onPress={finish} />;
  return (
    <Screen
      wide
      footer={
        <>
          <PageDots count={pages.length} index={index} />
          {isShort ? (
            <Row>
              <View style={styles.half}>{skip}</View>
              <View style={styles.half}>{next}</View>
            </Row>
          ) : (
            <>
              {next}
              {skip}
            </>
          )}
        </>
      }>
      <Animated.View key={index} entering={FadeInRight} style={[styles.page, isShort && styles.sideways]}>
        <page.Art size={artSize} />
        <View style={[styles.words, isShort && styles.half]}>
          <Txt variant="hero" center>
            {page.title}
          </Txt>
          <Txt center color={colors.onInkSoft} style={styles.body}>
            {page.body}
          </Txt>
        </View>
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { fontSize: 17, lineHeight: 26 },
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg },
  sideways: { flexDirection: 'row' },
  words: { gap: space.lg, alignItems: 'center' },
  half: { flex: 1 },
});
