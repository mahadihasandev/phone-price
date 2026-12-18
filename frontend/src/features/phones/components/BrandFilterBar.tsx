import { Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/components/shared";
import { PoppinsFonts } from "@/constants/theme";
import type { PhoneSortOption } from "@/features/phones/types";
import { useResolvedColorScheme } from "@/hooks/use-resolved-color-scheme";
import { useTheme } from "@/hooks/use-theme";

export interface BrandFilterBarProps {
  selectedSort: PhoneSortOption;
  onSelectSort: (sort: PhoneSortOption) => void;
}

const SORT_OPTIONS: readonly { label: string; value: PhoneSortOption }[] = [
  { label: "Lowest Price", value: "price_asc" },
  { label: "Most Viewed", value: "most_visited" },
  { label: "Newest", value: "latest" },
  { label: "Highest Price", value: "price_desc" },
];

/**
 * Full-width segmented pill tab bar matching clean frosted-track active-pill design.
 */
export function BrandFilterBar({
  selectedSort,
  onSelectSort,
}: BrandFilterBarProps) {
  const theme = useTheme();
  const scheme = useResolvedColorScheme();
  const isDark = scheme === "dark";

  const trackBg = isDark ? "#1D1F25" : "#F3F2F7";

  return (
    <View style={[styles.track, { backgroundColor: trackBg }]}>
      {SORT_OPTIONS.map((option) => {
        const isSelected = selectedSort === option.value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelectSort(option.value)}
            style={({ pressed }) => [
              styles.tabItem,
              isSelected && [
                styles.activePill,
                { backgroundColor: theme.surface },
              ],
              pressed && styles.pressed,
            ]}
          >
            <AppText
              variant="small"
              weight="bold"
              color={theme.text}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.82}
              style={styles.tabText}
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: "row",
    width: "100%",
    padding: 3,
    borderRadius: 999,
    gap: 2,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    paddingVertical: 9.5,
    borderRadius: 999,
  },
  activePill: {
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 5,
    elevation: 3.5,
  },
  tabText: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: "normal",
    fontSize: 11,
    lineHeight: 15,
  },
  pressed: {
    opacity: 0.78,
  },
});
