import {
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  Poppins_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/poppins';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { PropsWithChildren } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { useResolvedColorScheme } from '@/hooks/use-resolved-color-scheme';
import { StoreProvider } from '@/providers/StoreProvider';

const ROOT_FLEX_STYLE = { flex: 1 } as const;

function AppThemeProvider({ children }: PropsWithChildren) {
  const resolvedScheme = useResolvedColorScheme();

  return (
    <ThemeProvider value={resolvedScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <StatusBar style={resolvedScheme === 'dark' ? 'light' : 'dark'} />
      {children}
    </ThemeProvider>
  );
}

export function AppProvider({ children }: PropsWithChildren) {
  const [fontsLoaded, fontError] = useFonts({
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold,
  });

  return (
    <GestureHandlerRootView style={ROOT_FLEX_STYLE}>
      <StoreProvider>
        {fontsLoaded || fontError ? (
          <AppThemeProvider>{children}</AppThemeProvider>
        ) : null}
      </StoreProvider>
    </GestureHandlerRootView>
  );
}
