import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { colors } from '@/theme';
import { useResponsive } from '@/ui/responsive';
import { Txt } from '@/ui/Txt';
import { useReducedMotion } from '@/ui/useReducedMotion';
import { fitFontSize } from '../fitFontSize';

/** The word to act, alone in the true centre of the screen. A new `turnKey` animates it in. */
export function WordStage({ word, turnKey }: { word: string; turnKey: number }) {
  const { width, height, scale } = useResponsive();
  const reduced = useReducedMotion();
  const fontSize = fitFontSize(word, width - 96, height * 0.45, Math.round(72 * Math.max(1, scale * scale)));
  return (
    <View style={[StyleSheet.absoluteFill, styles.stage]}>
      <Animated.View key={turnKey} entering={reduced ? FadeIn : ZoomIn.duration(160)} style={styles.word}>
        <Txt fixed variant="hero" color={colors.white} center numberOfLines={3} adjustsFontSizeToFit style={{ fontSize, lineHeight: fontSize * 1.15 }}>
          {word}
        </Txt>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 48, pointerEvents: 'none' },
  word: { alignSelf: 'stretch' },
});
