import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque/700Bold';
import { BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque/800ExtraBold';
import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { ReducedMotionConfig, ReduceMotion } from 'react-native-reanimated';
import { useCallback, useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CrashScreen } from '@/features/app/CrashScreen';
import { Intro } from '@/features/app/Intro';
import { Notice } from '@/features/app/Notice';
import { useHydrated } from '@/stores/hydration';
import { colors } from '@/theme';
import { useReducedMotion } from '@/ui/useReducedMotion';

export const ErrorBoundary = CrashScreen;

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_700Bold,
  });
  const hydrated = useHydrated();
  const ready = (fontsLoaded || !!fontError) && hydrated;
  const [intro, setIntro] = useState(true);
  const endIntro = useCallback(() => setIntro(false), []);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  if (!ready) return null;
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {reducedMotion && <ReducedMotionConfig mode={ReduceMotion.Always} />}
      <Stack
        screenOptions={{
          headerShown: false,
          animation: reducedMotion ? 'fade' : 'slide_from_right',
          contentStyle: { backgroundColor: colors.ink },
        }}>
        <Stack.Screen name="game" options={{ gestureEnabled: false, animation: 'fade' }} />
      </Stack>
      {intro && <Intro onDone={endIntro} />}
      <Notice />
    </SafeAreaProvider>
  );
}
