import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppIcon, AppText } from "@/components/shared";
import { PoppinsFonts, Spacing } from "@/constants/theme";
import { useResolvedColorScheme } from "@/hooks/use-resolved-color-scheme";
import { useTheme } from "@/hooks/use-theme";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  selectSearchQuery,
  setSearchFocused,
  setSearchQuery,
  setThemePreference,
} from "@/store/slices/appSlice";

export interface EcommerceHeaderProps {
  onOpenDrawer: () => void;
  onSubmitSearch?: (query: string) => void;
}

/**
 * Clean single-row white header matching editorial minimalist navigation:
 * left menu & search toggle, centered PHONEPRICE wordmark, and right quick actions.
 */
export function EcommerceHeader({
  onOpenDrawer,
  onSubmitSearch,
}: EcommerceHeaderProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const scheme = useResolvedColorScheme();
  const dispatch = useAppDispatch();
  const searchQuery = useAppSelector(selectSearchQuery);
  const [searchOpen, setSearchOpen] = useState(false);

  const isDark = scheme === "dark";
  const headerBg = theme.surface;
  const foregroundColor = theme.text;
  const searchBg = theme.backgroundElement;
  const searchBorder = theme.border;
  const showSearchBar = searchOpen || searchQuery.length > 0;

  const handleToggleSearch = () => {
    if (showSearchBar) {
      if (searchQuery.length > 0) {
        dispatch(setSearchQuery(""));
      }
      dispatch(setSearchFocused(false));
      setSearchOpen(false);
      return;
    }

    dispatch(setSearchFocused(true));
    setSearchOpen(true);
  };

  return (
    <View style={{ backgroundColor: theme.background }}>
      <View
        style={[
          styles.wrapper,
          {
            paddingTop: Math.max(insets.top, Spacing.one) + 2,
            backgroundColor: headerBg,
          },
        ]}
      >
        <View style={styles.topRow}>
          <View style={styles.sideGroup}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open navigation menu"
              onPress={onOpenDrawer}
              hitSlop={6}
              style={({ pressed }) => [
                styles.iconButton,
                pressed && styles.pressed,
              ]}
            >
              <AppIcon
                name={{
                  ios: "line.3.horizontal",
                  android: "menu",
                  web: "menu",
                }}
                size={21}
                weight="semibold"
                color={foregroundColor}
              />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Toggle search"
              onPress={handleToggleSearch}
              hitSlop={6}
              style={({ pressed }) => [
                styles.iconButton,
                pressed && styles.pressed,
              ]}
            >
              <AppIcon
                name={{
                  ios: "magnifyingglass",
                  android: "search",
                  web: "search",
                }}
                size={19}
                weight="semibold"
                color={foregroundColor}
              />
            </Pressable>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go to Home"
            onPress={() => router.navigate("/")}
            style={({ pressed }) => [
              styles.brandCenter,
              pressed && styles.pressed,
            ]}
          >
            <AppText
              variant="mid"
              weight="bold"
              color={foregroundColor}
              numberOfLines={1}
              style={styles.brandWordmark}
            >
              PHONEPRICE
            </AppText>
          </Pressable>

          <View style={[styles.sideGroup, styles.rightGroup]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open RAM value deals"
              onPress={() => router.navigate("/category")}
              hitSlop={6}
              style={({ pressed }) => [
                styles.iconButton,
                pressed && styles.pressed,
              ]}
            >
              <AppIcon
                name={{ ios: "memorychip", android: "memory", web: "memory" }}
                size={19}
                color={foregroundColor}
              />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Toggle dark mode"
              onPress={() =>
                dispatch(setThemePreference(isDark ? "light" : "dark"))
              }
              hitSlop={6}
              style={({ pressed }) => [
                styles.iconButton,
                pressed && styles.pressed,
              ]}
            >
              <AppIcon
                name={
                  isDark
                    ? {
                        ios: "sun.max",
                        android: "light_mode",
                        web: "light_mode",
                      }
                    : { ios: "moon", android: "dark_mode", web: "dark_mode" }
                }
                size={19}
                color={foregroundColor}
              />
            </Pressable>
          </View>
        </View>

        {showSearchBar ? (
          <View
            style={[
              styles.searchContainer,
              {
                backgroundColor: searchBg,
                borderColor: searchBorder,
              },
            ]}
          >
            <AppIcon
              name={{
                ios: "magnifyingglass",
                android: "search",
                web: "search",
              }}
              size={15}
              color={theme.primary}
            />

            <TextInput
              value={searchQuery}
              onFocus={() => dispatch(setSearchFocused(true))}
              onChangeText={(text) => {
                dispatch(setSearchQuery(text));
                dispatch(setSearchFocused(true));
              }}
              onSubmitEditing={() => {
                dispatch(setSearchFocused(true));
                onSubmitSearch?.(searchQuery);
              }}
              placeholder="Search phone prices, brands, specs..."
              placeholderTextColor={theme.textSecondary}
              returnKeyType="search"
              autoCorrect={false}
              autoFocus={searchOpen}
              style={[styles.searchInput, { color: theme.text }]}
            />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                searchQuery.length > 0 ? "Clear search" : "Close search"
              }
              onPress={() => {
                if (searchQuery.length > 0) {
                  dispatch(setSearchQuery(""));
                } else {
                  dispatch(setSearchFocused(false));
                  setSearchOpen(false);
                }
              }}
              hitSlop={8}
              style={({ pressed }) => [
                styles.clearButton,
                pressed && styles.pressed,
              ]}
            >
              <AppIcon
                name={{
                  ios: "xmark.circle.fill",
                  android: "close",
                  web: "close",
                }}
                size={16}
                themeColor="textSecondary"
              />
            </Pressable>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: Spacing.two + 4,
    paddingBottom: Spacing.two,
    gap: Spacing.two,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 3,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 40,
  },
  sideGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
    width: 76,
  },
  rightGroup: {
    justifyContent: "flex-end",
  },
  iconButton: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  brandCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  brandWordmark: {
    fontFamily: PoppinsFonts.bold,
    fontWeight: "normal",
    fontSize: 18.5,
    lineHeight: 24,
    letterSpacing: 1.5,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: 36,
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: Spacing.two + 2,
    gap: Spacing.two,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    paddingVertical: 0,
  },
  clearButton: {
    padding: 4,
  },
  pressed: {
    opacity: 0.7,
  },
});
