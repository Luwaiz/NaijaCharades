import type { ErrorBoundaryProps } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useMatch } from '@/stores/match';
import { colors } from '@/theme';

/** Shown if a screen throws. Plain components only, so it cannot fail for the same reason. */
export function CrashScreen({ error, retry }: ErrorBoundaryProps) {
  const action = (label: string, onPress: () => void) => (
    <Pressable accessibilityRole="button" style={styles.button} onPress={onPress}>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
  return (
    <View style={styles.root}>
      <Text style={styles.title}>Wahala! Something broke.</Text>
      <Text style={styles.text}>Your history and word packs are safe.</Text>
      {action('Try again', retry)}
      {action('Discard the current game', () => {
        useMatch.getState().clear();
        retry();
      })}
      {__DEV__ && <Text style={styles.text}>{error.message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  title: { color: colors.onInk, fontSize: 24, fontWeight: '700', textAlign: 'center' },
  text: { color: colors.onInkSoft, textAlign: 'center' },
  button: { backgroundColor: colors.marigold, borderRadius: 14, paddingHorizontal: 24, minHeight: 52, justifyContent: 'center' },
  label: { color: colors.text, fontSize: 16, fontWeight: '700' },
});
