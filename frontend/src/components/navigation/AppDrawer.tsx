import { Drawer } from 'expo-router/drawer';

import { AppDrawerContent } from '@/components/navigation/AppDrawerContent';
import { EcommerceHeader } from '@/components/navigation/EcommerceHeader';
import { useTheme } from '@/hooks/use-theme';

/**
 * Root drawer navigator wrapping the main tab layout and hidden detail routes.
 */
export function AppDrawer() {
  const theme = useTheme();

  return (
    <Drawer
      drawerContent={(props) => <AppDrawerContent {...props} />}
      screenOptions={{
        drawerType: 'front',
        drawerStyle: {
          backgroundColor: theme.surface,
          width: 300,
        },
        sceneStyle: {
          backgroundColor: theme.background,
        },
      }}>
      <Drawer.Screen
        name="(tabs)"
        options={{
          title: 'PhonePrice',
          headerShown: true,
          header: ({ navigation }) => (
            <EcommerceHeader onOpenDrawer={() => navigation.openDrawer()} />
          ),
        }}
      />

      <Drawer.Screen
        name="phones/[slug]"
        options={{
          title: 'Phone Details',
          headerShown: false,
          drawerItemStyle: { display: 'none' },
        }}
      />

      <Drawer.Screen
        name="collections/[kind]"
        options={{
          title: 'Curated Collection',
          headerShown: false,
          drawerItemStyle: { display: 'none' },
        }}
      />
    </Drawer>
  );
}
