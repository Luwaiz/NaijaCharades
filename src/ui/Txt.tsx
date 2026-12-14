import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';
import { colors, fonts } from '@/theme';
import { useResponsive } from './responsive';

const variants = {
  hero: { fontFamily: fonts.display, fontSize: 44, lineHeight: 48 },
  title: { fontFamily: fonts.display, fontSize: 30, lineHeight: 36 },
  heading: { fontFamily: fonts.heading, fontSize: 20, lineHeight: 26 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22 },
  label: { fontFamily: fonts.bold, fontSize: 12, lineHeight: 16, letterSpacing: 1.2, textTransform: 'uppercase' },
} as const;

export function Txt({
  variant = 'body',
  color = colors.onInk,
  center,
  fixed,
  style,
  ...rest
}: TextProps & {
  variant?: keyof typeof variants;
  color?: string;
  center?: boolean;
  /** The size given is already worked out for this screen: do not scale it. */
  fixed?: boolean;
}) {
  const { scale } = useResponsive();
  const combined = [variants[variant], { color }, center && { textAlign: 'center' as const }, style];
  let sized: TextProps['style'] = combined;
  if (scale !== 1 && !fixed) {
    const flat = StyleSheet.flatten(combined) as TextStyle;
    sized = {
      ...flat,
      fontSize: flat.fontSize && flat.fontSize * scale,
      lineHeight: flat.lineHeight && flat.lineHeight * scale,
    };
  }
  // Very large system fonts would push game controls off screen.
  return <Text maxFontSizeMultiplier={1.3} {...rest} style={sized} />;
}
