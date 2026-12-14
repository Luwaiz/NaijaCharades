import { useRouter } from 'expo-router';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, MAX_WIDTH, space } from '@/theme';
import { CompactButtons, IconButton } from './Button';
import { Pattern } from './Pattern';
import { useResponsive } from './responsive';
import { Txt } from './Txt';

/** Standard page: patterned background, optional back header, scrolling body, pinned footer. */
export function Screen({
  title,
  subtitle,
  back = !!title,
  right,
  footer,
  children,
  scroll = true,
  wide,
}: {
  title?: string;
  subtitle?: string;
  back?: boolean;
  right?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  scroll?: boolean;
  /** Lets grids and side-by-side layouts use most of a tablet. */
  wide?: boolean;
}) {
  const router = useRouter();
  const { s, isTablet, isLandscape, isShort } = useResponsive();
  // Text is easiest to read in a narrow column, so it grows with the text and no further.
  const column = [styles.column, { maxWidth: wide && (isTablet || isLandscape) ? s(800) : s(MAX_WIDTH) }];
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const heading = title && (
    <View>
      <Txt variant={isShort ? 'heading' : 'title'}>{title}</Txt>
      {subtitle && <Txt color={colors.onInkSoft}>{subtitle}</Txt>}
    </View>
  );
  return (
    <View style={styles.root}>
      <Pattern />
      <SafeAreaView style={styles.fill}>
        <KeyboardAvoidingView style={styles.fill} behavior="padding">
          {(back || right) && (
            <View style={[column, styles.header]}>
              {back ? <IconButton icon="back" label="Back" onPress={goBack} /> : <View />}
              {/* Sideways, the title shares the header's row to leave room for the page. */}
              {isShort && <View style={styles.headerTitle}>{heading}</View>}
              {right}
            </View>
          )}
          <ScrollView
            style={styles.fill}
            scrollEnabled={scroll}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[column, styles.body, { gap: s(space.lg) }]}>
            {!isShort && heading}
            {children}
          </ScrollView>
          {/* Tall buttons would leave a sideways phone little room for the page. */}
          {footer && (
            <CompactButtons value={isShort}>
              <View style={[column, styles.footer, isShort && styles.shortFooter]}>{footer}</View>
            </CompactButtons>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  fill: { flex: 1 },
  column: { width: '100%', alignSelf: 'center', paddingHorizontal: space.xl },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: space.sm },
  headerTitle: { flex: 1, paddingLeft: space.md },
  body: { paddingTop: space.md, paddingBottom: space.xl, flexGrow: 1 },
  footer: { paddingVertical: space.md, gap: space.sm },
  shortFooter: { paddingVertical: space.xs, gap: space.xs },
});
