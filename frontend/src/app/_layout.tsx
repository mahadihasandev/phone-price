import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { AppDrawer } from '@/components/navigation/AppDrawer';
import { AppProvider } from '@/providers/AppProvider';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <AppProvider>
      <AnimatedSplashOverlay />
      <AppDrawer />
    </AppProvider>
  );
}
