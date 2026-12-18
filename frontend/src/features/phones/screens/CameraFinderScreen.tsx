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
import { CameraPhoneRow } from "@/features/phones/components/CameraPhoneRow";
import { RamGridSkeleton } from "@/features/phones/components/PhoneSkeletons";
import type { PhoneSummary } from "@/features/phones/types";
import { useResolvedColorScheme } from "@/hooks/use-resolved-color-scheme";
import { useTheme } from "@/hooks/use-theme";
import { getApiErrorMessage } from "@/utils/apiError";

type CameraSortMode = "best_value" | "lowest_price" | "highest_mp";

interface EnrichedCameraPhone {
  phone: PhoneSummary;
  maxMp: number;
  lensCount: number;
  unofficialNumeric: number;
  pricePerMp: number | null;
}

const CAMERA_SORT_OPTIONS: readonly { label: string; value: CameraSortMode }[] = [
  { label: "Best Value / MP", value: "best_value" },
  { label: "Lowest Price", value: "lowest_price" },
  { label: "Highest MP", value: "highest_mp" },
];

function parseMaxCameraMp(camera: string | null | undefined): number {
  if (!camera) {
    return 0;
  }
  const matches = camera.match(/(\d+(?:\.\d+)?)\s*MP/gi);
  if (!matches || matches.length === 0) {
    return 0;
  }

  let highest = 0;
  for (const token of matches) {
    const num = Number.parseFloat(token);
    if (Number.isFinite(num) && num > highest) {
      highest = num;
    }
  }
  return highest;
}

function parseCameraLensCount(camera: string | null | undefined): number {
  if (!camera || camera.trim().length === 0) {
    return 0;
  }
  return camera.split("+").filter((part) => part.trim().length > 0).length;
}

function parseEffectivePrice(phone: PhoneSummary): number {
  const raw = phone.discountPrice ?? phone.price;
  const value = Number.parseFloat(raw);
  return Number.isFinite(value) ? value : Number.MAX_SAFE_INTEGER;
}

/**
 * Dedicated Camera Finder screen with minimum MP tier filters, a sticky sort tab bar,
 * and price-per-megapixel rankings mirroring RamFinderScreen.
 */
export function CameraFinderScreen() {
  const router = useRouter();
  const theme = useTheme();
  const scheme = useResolvedColorScheme();
  const trackBg = scheme === "dark" ? "#1D1F25" : "#F3F2F7";

  const [selectedMinMp, setSelectedMinMp] = useState<number | null>(null);
  const [sortMode, setSortMode] = useState<CameraSortMode>("best_value");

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
    [router]
  );

  const enrichedPhones = useMemo<EnrichedCameraPhone[]>(() => {
    const items = phonesPage?.items ?? [];
    return items.map((phone) => {
      const maxMp = parseMaxCameraMp(phone.camera);
      const lensCount = parseCameraLensCount(phone.camera);
      const unofficialNumeric = parseEffectivePrice(phone);
      const pricePerMp =
        maxMp > 0 && unofficialNumeric < Number.MAX_SAFE_INTEGER
          ? unofficialNumeric / maxMp
          : null;
      return { phone, maxMp, lensCount, unofficialNumeric, pricePerMp };
    });
  }, [phonesPage]);

  const cameraTiers = useMemo(() => {
    const counts = new Map<number, number>();
    for (const item of enrichedPhones) {
      if (item.maxMp > 0) {
        counts.set(item.maxMp, (counts.get(item.maxMp) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([mp, count]) => ({ mp, count }));
  }, [enrichedPhones]);

  const filteredAndSorted = useMemo<EnrichedCameraPhone[]>(() => {
    const filtered =
      selectedMinMp === null
        ? enrichedPhones
        : enrichedPhones.filter((item) => item.maxMp >= selectedMinMp);

    return [...filtered].sort((a, b) => {
      if (sortMode === "best_value") {
        const aVal = a.pricePerMp ?? Number.MAX_SAFE_INTEGER;
        const bVal = b.pricePerMp ?? Number.MAX_SAFE_INTEGER;
        if (aVal !== bVal) {
          return aVal - bVal;
        }
        return a.unofficialNumeric - b.unofficialNumeric;
      }

      if (sortMode === "highest_mp") {
        if (b.maxMp !== a.maxMp) {
          return b.maxMp - a.maxMp;
        }
        return a.unofficialNumeric - b.unofficialNumeric;
      }

      return a.unofficialNumeric - b.unofficialNumeric;
    });
  }, [enrichedPhones, selectedMinMp, sortMode]);

  const phoneRows = useMemo<EnrichedCameraPhone[][]>(() => {
    const rows: EnrichedCameraPhone[][] = [];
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
            MINIMUM CAMERA MP
          </AppText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            <Pressable
              accessibilityRole="button"
              onPress={() => setSelectedMinMp(null)}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor:
                    selectedMinMp === null ? theme.primary : theme.surface,
                  borderColor:
                    selectedMinMp === null ? theme.primary : theme.border,
                },
                pressed && styles.pressed,
              ]}
            >
              <AppText
                variant="small"
                weight={selectedMinMp === null ? "bold" : "medium"}
                color={
                  selectedMinMp === null ? theme.primaryForeground : theme.text
                }
                style={styles.chipText}
              >
                All Cameras ({enrichedPhones.length})
              </AppText>
            </Pressable>

            {cameraTiers.map((tier) => {
              const isSelected = selectedMinMp === tier.mp;
              return (
                <Pressable
                  key={tier.mp}
                  accessibilityRole="button"
                  onPress={() => setSelectedMinMp(isSelected ? null : tier.mp)}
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
                    {tier.mp} MP+ ({tier.count})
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
            {CAMERA_SORT_OPTIONS.map((option) => {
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
                    color={isSelected ? theme.primary : theme.textSecondary}
                    numberOfLines={1}
                    style={styles.sortTabText}
                  >
                    {option.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={[styles.paddedRow, styles.sectionHeader]}>
          <AppText variant="normal" weight="bold" style={styles.sectionTitle}>
            {selectedMinMp !== null
              ? `${selectedMinMp} MP+ Camera Phones`
              : "Best Camera-for-Price Deals"}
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
              title="Could Not Load Camera Deals"
              description={getApiErrorMessage(
                error,
                "Check your connection and make sure the Laravel server is reachable."
              )}
              primaryActionLabel="Try Again"
              onPrimaryAction={() => void refetch()}
            />
          </View>
        ) : filteredAndSorted.length === 0 ? (
          <View style={styles.paddedRow}>
            <StateNoticeCard
              variant="empty"
              icon={{
                ios: "camera",
                android: "photo_camera",
                web: "photo_camera",
              }}
              title="No Phones Match This Camera Tier"
              description="Try selecting a lower minimum camera MP filter."
              primaryActionLabel="Show All Cameras"
              onPrimaryAction={() => setSelectedMinMp(null)}
            />
          </View>
        ) : (
          phoneRows.map((pair) => (
            <View
              key={`row-${pair[0].phone.id}`}
              style={[styles.paddedRow, styles.gridRow]}
            >
              <View style={styles.gridCol}>
                <CameraPhoneRow
                  phone={pair[0].phone}
                  maxMp={pair[0].maxMp}
                  lensCount={pair[0].lensCount}
                  pricePerMp={pair[0].pricePerMp}
                  onPress={handleOpenPhone}
                />
              </View>
              <View style={styles.gridCol}>
                {pair[1] ? (
                  <CameraPhoneRow
                    phone={pair[1].phone}
                    maxMp={pair[1].maxMp}
                    lensCount={pair[1].lensCount}
                    pricePerMp={pair[1].pricePerMp}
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
