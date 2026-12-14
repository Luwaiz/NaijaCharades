import { StyleSheet, TextInput, type TextInputProps } from 'react-native';
import { colors, fonts, radius, space } from '@/theme';
import { useResponsive } from './responsive';

export function Field(props: TextInputProps) {
  const { s } = useResponsive();
  const size = { fontSize: s(16), minHeight: s(48) };
  return <TextInput placeholderTextColor={colors.textSoft} {...props} style={[styles.input, size, props.style]} />;
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.cream,
    color: colors.text,
    fontFamily: fonts.bold,
    borderRadius: radius.sm,
    paddingHorizontal: space.lg,
    // Lets the box shrink beside a button on narrow screens.
    minWidth: 0,
  },
});
