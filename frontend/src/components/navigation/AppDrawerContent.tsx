import { usePathname, useRouter, type Href } from 'expo-router';
import { DrawerContentScrollView, type DrawerContentComponentProps } from 'expo-router/drawer';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon, AppText, type AppIconName } from '@/components/shared';
import { Spacing } from '@/constants/theme';
import { useGetBrandsQuery } from '@/features/phones/api';
import { useResolvedColorScheme } from '@/hooks/use-resolved-color-scheme';
import { useTheme } from '@/hooks/use-theme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectSelectedBrand,
  selectThemePreference,
  setSelectedBrand,
  setThemePreference,
} from '@/store/slices/appSlice';

interface DrawerNavItem {
  label: string;
  href: Href;
  matchPath: string;
  icon: AppIconName;
}

const DRAWER_ITEMS: readonly DrawerNavItem[] = [
  {
    label: 'Home',
    href: '/',
    matchPath: '/',
    icon: { ios: 'house', android: 'home', web: 'home' },
  },
  {
    label: 'RAM Deals',
    href: '/category',
    matchPath: '/category',
    icon: { ios: 'memorychip', android: 'memory', web: 'memory' },
  },
  {
    label: 'Settings',
    href: '/settings',
    matchPath: '/settings',
    icon: { ios: 'gearshape', android: 'settings', web: 'settings' },
  },
];

/**
 * Custom drawer navigation content with tab navigation, live brand filters, and dark mode toggle.
 */
export function AppDrawerContent({ navigation }: DrawerContentComponentProps) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const resolvedScheme = useResolvedColorScheme();
  const themePreference = useAppSelector(selectThemePreference);
  const selectedBrand = useAppSelector(selectSelectedBrand);
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const router = useRouter();

  const { data: brands = [] } = useGetBrandsQuery();

  const isDark = resolvedScheme === 'dark';

  const handleNavigate = (href: Href) => {
    navigation.closeDrawer();
    router.navigate(href);
  };

  const handleSelectBrand = (brandName: string | null) => {
    dispatch(setSelectedBrand(brandName));
    navigation.closeDrawer();
    router.navigate('/');
  };

  const handleToggleDarkMode = (enabled: boolean) => {
    dispatch(setThemePreference(enabled ? 'dark' : 'light'));
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.surface }]}>
      <DrawerContentScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: Math.max(insets.top, Spacing.three) + Spacing.two },
        ]}>
        <View
          style={[
            styles.headerCard,
            { backgroundColor: theme.backgroundElement, borderColor: theme.border },
          ]}>
          <View style={[styles.logoBox, { backgroundColor: theme.primary }]}>
            <AppText variant="mid" weight="bold" color={theme.primaryForeground}>
              PP
            </AppText>
          </View>
          <View style={styles.headerText}>
            <AppText variant="mid" weight="bold">
              PhonePrice
            </AppText>
            <AppText variant="small" themeColor="textSecondary">
              Unofficial & Official Phone Prices
            </AppText>
          </View>
        </View>

        <View style={styles.section}>
          <AppText variant="small" weight="semibold" themeColor="textSecondary" style={styles.sectionLabel}>
            NAVIGATION
          </AppText>

          {DRAWER_ITEMS.map((item) => {
            const isActive =
              item.matchPath === '/'
                ? pathname === '/' || pathname === '/index'
                : pathname === item.matchPath;

            return (
              <Pressable
                key={item.matchPath}
                accessibilityRole="button"
                onPress={() => handleNavigate(item.href)}
                style={({ pressed }) => [
                  styles.navItem,
                  isActive && { backgroundColor: theme.backgroundElement },
                  pressed && styles.pressed,
                ]}>
                <View style={styles.navItemLeft}>
                  <AppIcon
                    name={item.icon}
                    size={20}
                    color={isActive ? theme.primary : theme.textSecondary}
                  />
                  <AppText
                    variant="normal"
                    weight={isActive ? 'semibold' : 'medium'}
                    color={isActive ? theme.primary : theme.text}>
                    {item.label}
                  </AppText>
                </View>
                <AppIcon
                  name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                  size={15}
                  themeColor="textSecondary"
                />
              </Pressable>
            );
          })}
        </View>

        <View style={styles.section}>
          <AppText variant="small" weight="semibold" themeColor="textSecondary" style={styles.sectionLabel}>
            BRANDS
          </AppText>

          <Pressable
            accessibilityRole="button"
            onPress={() => handleSelectBrand(null)}
            style={({ pressed }) => [
              styles.navItem,
              selectedBrand === null && { backgroundColor: theme.backgroundElement },
              pressed && styles.pressed,
            ]}>
            <AppText
              variant="normal"
              weight={selectedBrand === null ? 'semibold' : 'medium'}
              color={selectedBrand === null ? theme.primary : theme.text}>
              All Brands
            </AppText>
          </Pressable>

          {brands.map((brand) => {
            const isSelected = selectedBrand === brand.name;
            return (
              <Pressable
                key={brand.name}
                accessibilityRole="button"
                onPress={() => handleSelectBrand(brand.name)}
                style={({ pressed }) => [
                  styles.navItem,
                  isSelected && { backgroundColor: theme.backgroundElement },
                  pressed && styles.pressed,
                ]}>
                <AppText
                  variant="normal"
                  weight={isSelected ? 'semibold' : 'medium'}
                  color={isSelected ? theme.primary : theme.text}>
                  {brand.name}
                </AppText>
                <View style={[styles.countPill, { backgroundColor: theme.backgroundElement }]}>
                  <AppText variant="small" themeColor="textSecondary">
                    {brand.phonesCount}
                  </AppText>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.section}>
          <AppText variant="small" weight="semibold" themeColor="textSecondary" style={styles.sectionLabel}>
            APPEARANCE
          </AppText>

          <View
            style={[
              styles.themeCard,
              { backgroundColor: theme.backgroundElement, borderColor: theme.border },
            ]}>
            <View style={styles.themeRow}>
              <View style={styles.navItemLeft}>
                <AppIcon
                  name={
                    isDark
                      ? { ios: 'moon.fill', android: 'dark_mode', web: 'dark_mode' }
                      : { ios: 'sun.max.fill', android: 'light_mode', web: 'light_mode' }
                  }
                  size={20}
                  color={theme.primary}
                />
                <View>
                  <AppText variant="normal" weight="semibold">
                    Dark Mode
                  </AppText>
                  <AppText variant="small" themeColor="textSecondary">
                    {themePreference === 'system' ? 'Following system' : isDark ? 'On' : 'Off'}
                  </AppText>
                </View>
              </View>

              <Switch
                value={isDark}
                onValueChange={handleToggleDarkMode}
                trackColor={{ false: theme.border, true: theme.primary }}
                thumbColor={theme.primaryForeground}
              />
            </View>

            {themePreference !== 'system' ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => dispatch(setThemePreference('system'))}
                style={({ pressed }) => [styles.resetSystemButton, pressed && styles.pressed]}>
                <AppText variant="small" weight="semibold" color={theme.primary}>
                  Reset to System Theme
                </AppText>
              </Pressable>
            ) : null}
          </View>
        </View>
      </DrawerContentScrollView>

      <View
        style={[
          styles.footer,
          {
            paddingBottom: Math.max(insets.bottom, Spacing.three),
            borderTopColor: theme.border,
          },
        ]}>
        <AppText variant="small" themeColor="textSecondary">
          PhonePrice · Lowest Price Finder
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.four,
    gap: Spacing.four,
  },
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two + 4,
    padding: Spacing.three,
    borderRadius: 16,
    borderWidth: 1,
  },
  logoBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  section: {
    gap: Spacing.one + 2,
  },
  sectionLabel: {
    paddingHorizontal: Spacing.one,
    letterSpacing: 0.6,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three - 2,
    paddingVertical: Spacing.two + 2,
    borderRadius: 12,
  },
  navItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two + 4,
  },
  countPill: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
    borderRadius: 999,
  },
  themeCard: {
    padding: Spacing.three,
    borderRadius: 14,
    borderWidth: 1,
    gap: Spacing.two,
  },
  themeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  resetSystemButton: {
    alignSelf: 'flex-start',
    paddingTop: Spacing.one,
  },
  footer: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  pressed: {
    opacity: 0.72,
  },
});
