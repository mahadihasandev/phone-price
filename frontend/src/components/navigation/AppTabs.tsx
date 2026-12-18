import { BlurTargetView, BlurView } from "expo-blur";
import {
  TabList,
  Tabs,
  TabSlot,
  TabTrigger,
  useTabTrigger,
} from "expo-router/ui";
import { type ComponentRef, useCallback, useMemo, useState } from "react";
import { Pressable, type TextStyle, View, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SearchSuggestionsOverlay } from "@/components/navigation/SearchSuggestionsOverlay";
import { AppIcon, AppText } from "@/components/shared";
import { MaxContentWidth, PoppinsFonts } from "@/constants/theme";
import { useResolvedColorScheme } from "@/hooks/use-resolved-color-scheme";
import { useTheme } from "@/hooks/use-theme";

type TabRouteConfig = {
  name: "index" | "category" | "camera" | "settings";
  href: "/" | "/category" | "/camera" | "/settings";
  label: string;
  icon: {
    ios: "house" | "memorychip" | "camera" | "gearshape";
    android: "home" | "memory" | "photo_camera" | "settings";
    web: "home" | "memory" | "photo_camera" | "settings";
  };
};

const TAB_ROUTES: readonly TabRouteConfig[] = [
  {
    name: "index",
    href: "/",
    label: "Home",
    icon: { ios: "house", android: "home", web: "home" },
  },
  {
    name: "category",
    href: "/category",
    label: "RAM",
    icon: { ios: "memorychip", android: "memory", web: "memory" },
  },
  {
    name: "camera",
    href: "/camera",
    label: "Camera",
    icon: { ios: "camera", android: "photo_camera", web: "photo_camera" },
  },
  {
    name: "settings",
    href: "/settings",
    label: "Settings",
    icon: { ios: "gearshape", android: "settings", web: "settings" },
  },
];

type TabPillButtonProps = {
  route: TabRouteConfig;
  activePillBg: string;
  activeColor: string;
  inactiveColor: string;
};

/**
 * Individual stadium tab button rendered inside the floating blurred pill bar.
 */
function TabPillButton({
  route,
  activePillBg,
  activeColor,
  inactiveColor,
}: TabPillButtonProps) {
  const { trigger, triggerProps } = useTabTrigger({ name: route.name });
  if (trigger?.hidden) {
    return null;
  }

  const { isFocused, onPress, onLongPress } = triggerProps;
  const iconColor = isFocused ? activeColor : inactiveColor;

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={route.label}
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [
        styles.tabItem,
        isFocused && { backgroundColor: activePillBg },
        pressed && styles.pressed,
      ]}
    >
      <AppIcon name={route.icon} size={20} color={iconColor} />
      <AppText
        variant="small"
        color={iconColor}
        numberOfLines={1}
        style={isFocused ? styles.labelActive : styles.label}
      >
        {route.label}
      </AppText>
    </Pressable>
  );
}

type FloatingPillTabBarProps = {
  blurTargetNode: ComponentRef<typeof View> | null;
};

/**
 * Floating frosted-glass pill bottom bar with real backdrop blur of the screen content behind it.
 */
function FloatingPillTabBar({ blurTargetNode }: FloatingPillTabBarProps) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const scheme = useResolvedColorScheme();
  const isDark = scheme === "dark";

  const blurTarget = useMemo(
    () => ({ current: blurTargetNode }),
    [blurTargetNode],
  );

  const activePillBg = isDark
    ? "rgba(255, 255, 255, 0.16)"
    : "rgba(205, 210, 224, 0.42)";
  const fallbackBg = isDark
    ? "rgba(22, 23, 26, 0.78)"
    : "rgba(255, 255, 255, 0.76)";
  const trackBorder = isDark
    ? "rgba(255, 255, 255, 0.18)"
    : "rgba(15, 23, 42, 0.08)";
  const frostHighlightBg = isDark
    ? "rgba(20, 22, 26, 0.18)"
    : "rgba(255, 255, 255, 0.18)";
  const pillBoxShadow = isDark
    ? "0px 4px 14px rgba(0, 0, 0, 0.50), 0px 14px 34px rgba(0, 0, 0, 0.72)"
    : "0px 4px 12px rgba(15, 23, 42, 0.24), 0px 12px 32px rgba(15, 23, 42, 0.36)";

  return (
    <View
      pointerEvents="box-none"
      style={[styles.outerHost, { paddingBottom: Math.max(insets.bottom, 10) }]}
    >
      <View style={[styles.pillShadow, { boxShadow: pillBoxShadow }]}>
        <View
          style={[
            styles.pillShell,
            {
              borderColor: trackBorder,
              backgroundColor: blurTargetNode ? "transparent" : fallbackBg,
            },
          ]}
        >
          {blurTargetNode ? (
            <>
              <BlurView
                blurTarget={blurTarget}
                blurMethod="dimezisBlurView"
                blurReductionFactor={4}
                tint={isDark ? "dark" : "light"}
                intensity={68}
                style={styles.blurBackdrop}
              />
              <View
                pointerEvents="none"
                style={[
                  styles.blurBackdrop,
                  { backgroundColor: frostHighlightBg },
                ]}
              />
            </>
          ) : null}

          <View style={styles.pillRow}>
            {TAB_ROUTES.map((route) => (
              <TabPillButton
                key={route.name}
                route={route}
                activePillBg={activePillBg}
                activeColor={theme.text}
                inactiveColor={theme.textSecondary}
              />
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

/**
 * Bottom tab navigator with 3 tabs (Home, RAM, Settings) over a shared blur target.
 */
export function AppTabs() {
  const [blurTargetNode, setBlurTargetNode] = useState<ComponentRef<
    typeof View
  > | null>(null);

  const attachBlurTarget = useCallback(
    (node: ComponentRef<typeof View> | null) => {
      setBlurTargetNode((prev) => (prev === node ? prev : node));
    },
    [],
  );

  return (
    <Tabs style={styles.flexOne}>
      <BlurTargetView ref={attachBlurTarget} style={styles.flexOne}>
        <TabSlot style={styles.flexOne} />
      </BlurTargetView>

      <SearchSuggestionsOverlay />

      <FloatingPillTabBar blurTargetNode={blurTargetNode} />

      <TabList style={styles.hiddenTabList}>
        {TAB_ROUTES.map((route) => (
          <TabTrigger key={route.name} name={route.name} href={route.href} />
        ))}
      </TabList>
    </Tabs>
  );
}

const styles = {
  flexOne: {
    flex: 1,
  },
  hiddenTabList: {
    display: "none",
  },
  outerHost: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    paddingHorizontal: 8,
  },
  pillShadow: {
    width: "100%",
    maxWidth: MaxContentWidth - 16,
    borderRadius: 36,
  },
  pillShell: {
    width: "100%",
    borderRadius: 36,
    borderWidth: 1,
    overflow: "hidden",
  },
  blurBackdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 36,
  },
  pillRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 4,
    gap: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 11.5,
    paddingHorizontal: 8,
    borderRadius: 999,
    gap: 2,
  },
  label: {
    fontFamily: PoppinsFonts.medium,
    fontWeight: "normal",
    fontSize: 11,
    lineHeight: 14,
  },
  labelActive: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: "normal",
    fontSize: 11,
    lineHeight: 14,
  },
  pressed: {
    opacity: 0.78,
  },
} satisfies {
  flexOne: ViewStyle;
  hiddenTabList: ViewStyle;
  outerHost: ViewStyle;
  pillShadow: ViewStyle;
  pillShell: ViewStyle;
  blurBackdrop: ViewStyle;
  pillRow: ViewStyle;
  tabItem: ViewStyle;
  label: TextStyle;
  labelActive: TextStyle;
  pressed: ViewStyle;
};
