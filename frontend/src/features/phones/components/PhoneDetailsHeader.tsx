import { useRouter } from "expo-router";
import { Pressable, Share, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppIcon, AppText } from "@/components/shared";
import { PoppinsFonts, Spacing } from "@/constants/theme";
import { useResolvedColorScheme } from "@/hooks/use-resolved-color-scheme";
import { useTheme } from "@/hooks/use-theme";
import { useAppDispatch } from "@/store/hooks";
import { setThemePreference } from "@/store/slices/appSlice";

export interface PhoneDetailsHeaderProps {
  brand?: string;
  title?: string;
  shareMessage?: string;
}

/**
 * Clean single-row white details header matching EcommerceHeader's thin blue bottom border,
 * featuring back navigation, centered device title + brand, and share + theme toggle.
 */
export function PhoneDetailsHeader({
  brand,
  title,
  shareMessage,
}: PhoneDetailsHeaderProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const scheme = useResolvedColorScheme();
  const dispatch = useAppDispatch();

  const isDark = scheme === "dark";

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/");
  };

  const handleShare = () => {
    if (!shareMessage) {
      return;
    }
    void Share.share({ message: shareMessage });
  };

  return (
    <View style={{ backgroundColor: theme.background }}>
      <View
        style={[
          styles.wrapper,
          {
            paddingTop: Math.max(insets.top, Spacing.one) + 2,
            backgroundColor: theme.surface,
          },
        ]}
      >
        <View style={styles.topRow}>
          <View style={styles.sideGroup}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={handleBack}
              hitSlop={8}
              style={({ pressed }) => [
                styles.iconButton,
                pressed && styles.pressed,
              ]}
            >
              <AppIcon
                name={{
                  ios: "chevron.left",
                  android: "arrow_back",
                  web: "arrow_back",
                }}
                size={21}
                weight="semibold"
                color={theme.text}
              />
            </Pressable>
          </View>

          <View style={styles.centerGroup}>
            <AppText
              variant="normal"
              color={theme.text}
              numberOfLines={1}
              style={styles.titleText}
            >
              {title ?? "Phone Details"}
            </AppText>
            {brand ? (
              <AppText
                variant="small"
                color={theme.primary}
                numberOfLines={1}
                style={styles.brandSubtext}
              >
                {brand.toUpperCase()} · SPECS &amp; PRICES
              </AppText>
            ) : null}
          </View>

          <View style={[styles.sideGroup, styles.rightGroup]}>
            {shareMessage ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Share phone price"
                onPress={handleShare}
                hitSlop={6}
                style={({ pressed }) => [
                  styles.iconButton,
                  pressed && styles.pressed,
                ]}
              >
                <AppIcon
                  name={{
                    ios: "square.and.arrow.up",
                    android: "share",
                    web: "share",
                  }}
                  size={18}
                  color={theme.text}
                />
              </Pressable>
            ) : null}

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
                color={theme.text}
              />
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: Spacing.two + 4,
    paddingBottom: Spacing.two,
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
    height: 42,
  },
  sideGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    width: 72,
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
  centerGroup: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  titleText: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: "normal",
    fontSize: 14.5,
    lineHeight: 18,
  },
  brandSubtext: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: "normal",
    fontSize: 9.5,
    lineHeight: 12,
    letterSpacing: 0.5,
  },
  pressed: {
    opacity: 0.7,
  },
});
