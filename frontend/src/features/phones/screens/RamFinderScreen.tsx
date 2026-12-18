import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { AppText, StateNoticeCard } from "@/components/shared";
import { MaxContentWidth, PoppinsFonts, Spacing } from "@/constants/theme";
import { DEFAULT_PHONES_QUERY, useGetPhonesQuery } from "@/features/phones/api";
import { RamGridSkeleton } from "@/features/phones/components/PhoneSkeletons";
import { RamPhoneRow } from "@/features/phones/components/RamPhoneRow";
import type { PhoneSummary } from "@/features/phones/types";
import { useResolvedColorScheme } from "@/hooks/use-resolved-color-scheme";
import { useTheme } from "@/hooks/use-theme";
import { getApiErrorMessage } from "@/utils/apiError";

type RamSortMode = "best_value" | "lowest_price" | "highest_ram";

interface EnrichedRamPhone {
  phone: PhoneSummary;
  ramGb: number;
  unofficialNumeric: number;
  pricePerGb: number | null;
}

const RAM_SORT_OPTIONS: readonly { label: string; value: RamSortMode }[] = [
  { label: "Best Value / GB", value: "best_value" },
  { label: "Lowest Price", value: "lowest_price" },
  { label: "Highest RAM", value: "highest_ram" },
];

function parseRamGb(ram: string | null): number {
  if (!ram) {
    return 0;
  }
  const match = ram.match(/(\d+(?:\.\d+)?)/);
  if (!match) {
    return 0;
  }
  const value = Number.parseFloat(match[1]);
  return Number.isFinite(value) ? value : 0;
}

function parseEffectivePrice(phone: PhoneSummary): number {
  const raw = phone.discountPrice ?? phone.price;
  const value = Number.parseFloat(raw);
  return Number.isFinite(value) ? value : Number.MAX_SAFE_INTEGER;
}

/**
 * Dedicated RAM Finder screen with minimum RAM tier filters, a sticky sort tab bar
 * below the header, and price-per-GB rankings.
 */
export function RamFinderScreen() {
  const router = useRouter();
  const theme = useTheme();
  const scheme = useResolvedColorScheme();
  const trackBg = scheme === "dark" ? "#1D1F25" : "#F3F2F7";

  const [selectedMinRam, setSelectedMinRam] = useState<number | null>(null);
  const [sortMode, setSortMode] = useState<RamSortMode>("best_value");

  const {
    data: phonesPage,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetPhonesQuery(DEFAULT_PHONES_QUERY);

  const handleOpenPhone = useCallback(
    (slug: string) => {
      router.push({
        pathname: "/phones/[slug]",
        params: { slug },
      });
    },
    [router],
  );

  const enrichedPhones = useMemo<EnrichedRamPhone[]>(() => {
    const items = phonesPage?.items ?? [];
    return items.map((phone) => {
      const ramGb = parseRamGb(phone.ram);
      const unofficialNumeric = parseEffectivePrice(phone);
      const pricePerGb =
        ramGb > 0 && unofficialNumeric < Number.MAX_SAFE_INTEGER
          ? unofficialNumeric / ramGb
          : null;
      return { phone, ramGb, unofficialNumeric, pricePerGb };
    });
  }, [phonesPage]);

  const ramTiers = useMemo(() => {
    const counts = new Map<number, number>();
    for (const item of enrichedPhones) {
      if (item.ramGb > 0) {
        counts.set(item.ramGb, (counts.get(item.ramGb) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([ramGb, count]) => ({ ramGb, count }));
  }, [enrichedPhones]);

  const filteredAndSorted = useMemo<EnrichedRamPhone[]>(() => {
    const list =
      selectedMinRam === null
        ? enrichedPhones
        : enrichedPhones.filter((item) => item.ramGb >= selectedMinRam);

    return [...list].sort((a, b) => {
      if (sortMode === "best_value") {
        const aVal = a.pricePerGb ?? Number.MAX_SAFE_INTEGER;
        const bVal = b.pricePerGb ?? Number.MAX_SAFE_INTEGER;
        if (aVal !== bVal) {
          return aVal - bVal;
        }
        return a.unofficialNumeric - b.unofficialNumeric;
      }

      if (sortMode === "highest_ram") {
        if (b.ramGb !== a.ramGb) {
          return b.ramGb - a.ramGb;
        }
        return a.unofficialNumeric - b.unofficialNumeric;
      }

      return a.unofficialNumeric - b.unofficialNumeric;
    });
  }, [enrichedPhones, selectedMinRam, sortMode]);

  const phoneRows = useMemo<EnrichedRamPhone[][]>(() => {
    const rows: EnrichedRamPhone[][] = [];
    for (let i = 0; i < filteredAndSorted.length; i += 2) {
      rows.push(filteredAndSorted.slice(i, i + 2));
    }
    return rows;
  }, [filteredAndSorted]);

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.listContent}
        stickyHeaderIndices={[1]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={() => void refetch()}
            tintColor={theme.primary}
          />
        }
      >
        <View style={styles.filterBlock}>
          <AppText
            variant="small"
            weight="bold"
            themeColor="textSecondary"
            style={styles.filterLabel}
          >
            MINIMUM RAM
          </AppText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            <Pressable
              accessibilityRole="button"
              onPress={() => setSelectedMinRam(null)}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor:
                    selectedMinRam === null ? theme.primary : theme.surface,
                  borderColor:
                    selectedMinRam === null ? theme.primary : theme.border,
                },
                pressed && styles.pressed,
              ]}
            >
              <AppText
                variant="small"
                weight={selectedMinRam === null ? "bold" : "medium"}
                color={
                  selectedMinRam === null ? theme.primaryForeground : theme.text
                }
                style={styles.chipText}
              >
                All RAM ({enrichedPhones.length})
              </AppText>
            </Pressable>

            {ramTiers.map((tier) => {
              const isSelected = selectedMinRam === tier.ramGb;
              return (
                <Pressable
                  key={tier.ramGb}
                  accessibilityRole="button"
                  onPress={() =>
                    setSelectedMinRam(isSelected ? null : tier.ramGb)
                  }
                  style={({ pressed }) => [
                    styles.chip,
                    {
                      backgroundColor: isSelected
                        ? theme.primary
                        : theme.surface,
                      borderColor: isSelected ? theme.primary : theme.border,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <AppText
                    variant="small"
                    weight={isSelected ? "bold" : "medium"}
                    color={isSelected ? theme.primaryForeground : theme.text}
                    style={styles.chipText}
                  >
                    {tier.ramGb} GB+ ({tier.count})
                  </AppText>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <View
          style={[
            styles.stickyTabsWrap,
            { backgroundColor: theme.background },
          ]}
        >
          <View style={[styles.sortTrack, { backgroundColor: trackBg }]}>
            {RAM_SORT_OPTIONS.map((option) => {
              const isSelected = sortMode === option.value;
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => setSortMode(option.value)}
                  style={({ pressed }) => [
                    styles.sortTabItem,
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
                    minimumFontScale={0.85}
                    style={styles.sortTabText}
                  >
                    {option.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={[styles.sectionHeader, styles.paddedRow]}>
          <AppText variant="normal" weight="bold" style={styles.sectionTitle}>
            {selectedMinRam
              ? `${selectedMinRam} GB+ RAM Smartphones`
              : "Best RAM-for-Price Deals"}
          </AppText>
          <AppText
            variant="small"
            themeColor="textSecondary"
            style={styles.sectionCount}
          >
            {filteredAndSorted.length}{" "}
            {filteredAndSorted.length === 1 ? "model" : "models"}
          </AppText>
        </View>

        {isLoading ? (
          <View style={styles.paddedRow}>
            <RamGridSkeleton />
          </View>
        ) : isError ? (
          <View style={styles.paddedRow}>
            <StateNoticeCard
              variant="error"
              title="Could Not Load RAM Deals"
              description={getApiErrorMessage(
                error,
                "Check your connection and make sure the Laravel server is reachable.",
              )}
              primaryActionLabel="Try Again"
              onPrimaryAction={() => void refetch()}
            />
          </View>
        ) : filteredAndSorted.length === 0 ? (
          <View style={styles.paddedRow}>
            <StateNoticeCard
              variant="empty"
              icon={{ ios: "memorychip", android: "memory", web: "memory" }}
              title="No Phones Match This RAM Tier"
              description="Try selecting a lower minimum RAM filter."
              primaryActionLabel="Show All RAM"
              onPrimaryAction={() => setSelectedMinRam(null)}
            />
          </View>
        ) : (
          phoneRows.map((pair) => (
            <View
              key={`row-${pair[0].phone.id}`}
              style={[styles.paddedRow, styles.gridRow]}
            >
              <View style={styles.gridCol}>
                <RamPhoneRow
                  phone={pair[0].phone}
                  ramGb={pair[0].ramGb}
                  pricePerGb={pair[0].pricePerGb}
                  onPress={handleOpenPhone}
                />
              </View>
              <View style={styles.gridCol}>
                {pair[1] ? (
                  <RamPhoneRow
                    phone={pair[1].phone}
                    ramGb={pair[1].ramGb}
                    pricePerGb={pair[1].pricePerGb}
                    onPress={handleOpenPhone}
                  />
                ) : null}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: "center",
  },
  scrollView: {
    width: "100%",
    maxWidth: MaxContentWidth,
  },
  listContent: {
    paddingTop: Spacing.one + 2,
    paddingBottom: 92,
  },
  filterBlock: {
    paddingHorizontal: Spacing.two + 2,
    gap: 4,
    marginBottom: 4,
  },
  stickyTabsWrap: {
    paddingHorizontal: Spacing.two + 2,
    paddingTop: 3,
    paddingBottom: 5,
  },
  paddedRow: {
    paddingHorizontal: Spacing.two + 2,
  },
  gridRow: {
    flexDirection: "row",
    gap: 5,
    marginBottom: 5,
  },
  gridCol: {
    flex: 1,
  },
  filterLabel: {
    fontSize: 10,
    lineHeight: 13,
  },
  chipsRow: {
    gap: 5,
    paddingVertical: 2,
    paddingHorizontal: 1,
  },
  chip: {
    paddingHorizontal: Spacing.two + 2,
    paddingVertical: 4.5,
    borderRadius: 5,
    borderWidth: 1,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  sortTrack: {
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
  sortTabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    paddingVertical: 9,
    borderRadius: 999,
  },
  activePill: {
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 5,
    elevation: 3.5,
  },
  chipText: {
    fontFamily: PoppinsFonts.medium,
    fontWeight: "normal",
    fontSize: 11,
    lineHeight: 14,
  },
  sortTabText: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: "normal",
    fontSize: 11,
    lineHeight: 15,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    paddingTop: 1,
    paddingBottom: 5,
  },
  sectionTitle: {
    fontSize: 14,
    lineHeight: 18,
  },
  sectionCount: {
    fontSize: 11,
    lineHeight: 14,
  },
  pressed: {
    opacity: 0.78,
  },
});
