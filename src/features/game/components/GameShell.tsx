import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/theme';
import { Pattern } from '@/ui/Pattern';

export function GameShell({ background = colors.ink, plain, children }: {
  background?: string;
  /** Drops the patterned backdrop where drawing speed matters. */
  plain?: boolean;
  children: React.ReactNode;
}) {
  return (
    <View style={[styles.fill, { backgroundColor: background }]}>
      {!plain && <Pattern />}
      <SafeAreaView style={styles.fill}>{children}</SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
