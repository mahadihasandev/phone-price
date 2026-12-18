import { StyleSheet, View } from "react-native";

import { AppCard, AppSkeleton } from "@/components/shared";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

const SKELETON_ROWS = [0, 1, 2, 3, 4, 5] as const;
const RAM_SKELETON_PAIRS = [
  [0, 1],
  [2, 3],
  [4, 5],
] as const;
const BRAND_SKELETON_ITEMS = [0, 1, 2, 3, 4] as const;

/**
 * Banner carousel shimmer skeleton matching HomePromoBanner geometry.
 */
export function HomeBannerSkeleton() {
  return (
    <View style={styles.bannerSkeletonWrap}>
      <AppSkeleton width="100%" height={142} borderRadius={14} />
    </View>
  );
}

/**
 * Horizontal brand logo slider skeleton matching BrandImageSlider geometry.
 */
export function BrandSliderSkeleton() {
  return (
    <View style={styles.brandRow}>
      {BRAND_SKELETON_ITEMS.map((idx) => (
        <View key={idx} style={styles.brandItem}>
          <AppSkeleton width={70} height={41} borderRadius={6} />
          <AppSkeleton width={44} height={10} borderRadius={3} />
        </View>
      ))}
    </View>
  );
}

/**
 * Compact price-row skeleton list matching PhonePriceRow geometry on HomeScreen.
 */
export function HomePriceListSkeleton() {
  const theme = useTheme();

  return (
    <View style={styles.listStack}>
      {SKELETON_ROWS.map((idx) => (
        <AppCard
          key={idx}
          variant="outlined"
          padding="none"
          style={styles.homeCard}
        >
          <View style={styles.homeTop}>
            <AppSkeleton width={38} height={44} borderRadius={5} />
            <View style={styles.homeInfo}>
              <View style={styles.inlineRow}>
                <AppSkeleton width={54} height={11} borderRadius={3} />
                <AppSkeleton width={64} height={11} borderRadius={3} />
                <AppSkeleton width={76} height={12} borderRadius={3} />
              </View>
              <View style={styles.titleSplitRow}>
                <AppSkeleton width="58%" height={15} borderRadius={4} />
                <AppSkeleton width={82} height={11} borderRadius={3} />
              </View>
            </View>
          </View>

          <View
            style={[
              styles.homePriceStrip,
              {
                backgroundColor: theme.backgroundElement,
                borderTopColor: theme.border,
              },
            ]}
          >
            <View style={styles.priceCell}>
              <AppSkeleton width={52} height={9} borderRadius={3} />
              <AppSkeleton width={88} height={13} borderRadius={4} />
            </View>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <View style={styles.priceCell}>
              <AppSkeleton width={46} height={9} borderRadius={3} />
              <AppSkeleton width={82} height={12} borderRadius={4} />
            </View>
            <AppSkeleton width={22} height={22} borderRadius={5} />
          </View>
        </AppCard>
      ))}
    </View>
  );
}

/**
 * 2-column RAM grid skeleton matching RamPhoneRow geometry on RamFinderScreen.
 */
export function RamGridSkeleton() {
  const theme = useTheme();

  return (
    <View style={styles.listStack}>
      {RAM_SKELETON_PAIRS.map((pair) => (
        <View key={pair[0]} style={styles.gridRow}>
          {pair.map((item) => (
            <AppCard
              key={item}
              variant="outlined"
              padding="none"
              style={styles.ramCard}
            >
              <View
                style={[
                  styles.ramImageStage,
                  { borderBottomColor: theme.border },
                ]}
              >
                <AppSkeleton
                  width={52}
                  height={15}
                  borderRadius={4}
                  style={styles.ramPillPos}
                />
                <AppSkeleton width="62%" height={68} borderRadius={6} />
              </View>
              <View style={styles.ramBody}>
                <View style={styles.titleSplitRow}>
                  <AppSkeleton width={46} height={10} borderRadius={3} />
                  <AppSkeleton width={38} height={10} borderRadius={3} />
                </View>
                <AppSkeleton width="86%" height={14} borderRadius={4} />
                <AppSkeleton width="68%" height={10} borderRadius={3} />
              </View>
              <View
                style={[
                  styles.ramPriceStrip,
                  {
                    backgroundColor: theme.backgroundElement,
                    borderTopColor: theme.border,
                  },
                ]}
              >
                <View style={styles.titleSplitRow}>
                  <AppSkeleton width={48} height={9} borderRadius={3} />
                  <AppSkeleton width={64} height={12} borderRadius={3} />
                </View>
                <View style={styles.titleSplitRow}>
                  <AppSkeleton width={40} height={9} borderRadius={3} />
                  <AppSkeleton width={58} height={10} borderRadius={3} />
                </View>
              </View>
            </AppCard>
          ))}
        </View>
      ))}
    </View>
  );
}

/**
 * Full Details screen skeleton matching gallery, price comparison, shops, and specs.
 */
export function PhoneDetailsSkeleton() {
  return (
    <View style={styles.detailsContainer}>
      <AppSkeleton width="100%" height={250} borderRadius={0} />
      <View style={styles.detailsThumbs}>
        <AppSkeleton width={52} height={52} borderRadius={6} />
        <AppSkeleton width={52} height={52} borderRadius={6} />
        <AppSkeleton width={52} height={52} borderRadius={6} />
      </View>

      <View style={styles.detailsBody}>
        <View style={styles.inlineRow}>
          <AppSkeleton width={68} height={20} borderRadius={5} />
          <AppSkeleton width={82} height={20} borderRadius={5} />
          <AppSkeleton width={64} height={20} borderRadius={5} />
        </View>
        <AppSkeleton width="72%" height={24} borderRadius={5} />

        <AppCard variant="outlined" padding="sm" style={styles.detailsCard}>
          <View style={styles.titleSplitRow}>
            <AppSkeleton width={110} height={12} borderRadius={3} />
            <AppSkeleton width={90} height={18} borderRadius={5} />
          </View>
          <View style={styles.gridRow}>
            <AppSkeleton
              width="48.5%"
              height={68}
              borderRadius={6}
              style={styles.flexOne}
            />
            <AppSkeleton
              width="48.5%"
              height={68}
              borderRadius={6}
              style={styles.flexOne}
            />
          </View>
          <AppSkeleton width="65%" height={12} borderRadius={3} />
        </AppCard>

        <AppCard variant="outlined" padding="sm" style={styles.detailsCard}>
          <View style={styles.titleSplitRow}>
            <AppSkeleton width={130} height={15} borderRadius={4} />
            <AppSkeleton width={60} height={18} borderRadius={5} />
          </View>
          <AppSkeleton width="100%" height={56} borderRadius={6} />
          <AppSkeleton width="100%" height={56} borderRadius={6} />
        </AppCard>

        <View style={styles.gridWrap}>
          <AppSkeleton width="48.8%" height={52} borderRadius={6} />
          <AppSkeleton width="48.8%" height={52} borderRadius={6} />
          <AppSkeleton width="48.8%" height={52} borderRadius={6} />
          <AppSkeleton width="48.8%" height={52} borderRadius={6} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bannerSkeletonWrap: {
    paddingBottom: 8,
  },
  brandRow: {
    flexDirection: "row",
    gap: 4,
    paddingVertical: 14,
    overflow: "hidden",
  },
  brandItem: {
    alignItems: "center",
    gap: 4,
  },
  listStack: {
    gap: 5,
  },
  homeCard: {
    borderRadius: 7,
  },
  homeTop: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.two,
    paddingVertical: 6,
    gap: Spacing.two,
  },
  homeInfo: {
    flex: 1,
    gap: 5,
  },
  inlineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  titleSplitRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  homePriceStrip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.two,
    paddingVertical: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    gap: Spacing.two,
  },
  priceCell: {
    flex: 1,
    gap: 3,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    height: 22,
  },
  gridRow: {
    flexDirection: "row",
    gap: 5,
  },
  ramCard: {
    flex: 1,
    borderRadius: 7,
  },
  ramImageStage: {
    height: 98,
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 6,
    paddingHorizontal: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    position: "relative",
  },
  ramPillPos: {
    position: "absolute",
    top: 5,
    left: 5,
  },
  ramBody: {
    paddingHorizontal: 7,
    paddingVertical: 7,
    gap: 5,
  },
  ramPriceStrip: {
    paddingHorizontal: 7,
    paddingVertical: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    gap: 4,
  },
  detailsContainer: {
    gap: 8,
  },
  detailsThumbs: {
    flexDirection: "row",
    paddingHorizontal: Spacing.two + 2,
    gap: 6,
  },
  detailsBody: {
    paddingHorizontal: Spacing.two + 2,
    gap: 8,
  },
  detailsCard: {
    gap: 8,
    padding: 10,
  },
  gridWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
  },
  flexOne: {
    flex: 1,
  },
});
