import { memo, useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, Path, Pattern as SvgPattern, Rect } from 'react-native-svg';
import { colors } from '@/theme';

/** Ankara-style wax print: rings, petals and zigzags, drawn faintly behind content. */
export const Pattern = memo(function Pattern({ color = colors.cream, opacity = 0.06 }: { color?: string; opacity?: number }) {
  // Unique per instance: on web, a hidden screen's pattern cannot be referenced by another.
  const id = `ankara-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <View style={[StyleSheet.absoluteFill, { opacity, pointerEvents: 'none' }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <SvgPattern id={id} width={120} height={120} patternUnits="userSpaceOnUse">
            <G stroke={color} strokeWidth={3} fill="none">
              <Circle cx={30} cy={30} r={26} />
              <Circle cx={30} cy={30} r={15} />
              <Circle cx={30} cy={30} r={5} fill={color} />
              <Path d="M90 4q20 26 0 52q-20-26 0-52zM64 30q26-20 52 0q-26 20-52 0z" />
              <Path d="M0 90l15-18 15 18 15-18 15 18 15-18 15 18 15-18 15 18" />
              <Path d="M0 112l15-18 15 18 15-18 15 18 15-18 15 18 15-18 15 18" />
            </G>
          </SvgPattern>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
});
