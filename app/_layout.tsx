import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  SchibstedGrotesk_500Medium,
  SchibstedGrotesk_700Bold,
} from '@expo-google-fonts/schibsted-grotesk';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { C } from '@/constants/design';

export const unstable_settings = {
  anchor: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

// shortcut: the redesign is light-only; add a night ground if dark mode is wanted.
const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: C.paper, card: C.paper, primary: C.accent, text: C.ink, border: C.rule },
};

export default function RootLayout() {
  const [loaded, error] = useFonts({ SchibstedGrotesk_500Medium, SchibstedGrotesk_700Bold });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  // Font failure falls through to the system face rather than blocking the app.
  if (!loaded && !error) return null;

  return (
    <ThemeProvider value={theme}>
      <Stack screenOptions={{ contentStyle: { backgroundColor: C.paper } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style="dark" />
    </ThemeProvider>
  );
}
