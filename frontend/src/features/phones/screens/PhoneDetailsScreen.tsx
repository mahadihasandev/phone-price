import { useRouter } from "expo-router";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { AppCard, AppText, StateNoticeCard } from "@/components/shared";
import { MaxContentWidth, PoppinsFonts, Spacing } from "@/constants/theme";
import { useGetPhoneBySlugQuery } from "@/features/phones/api";
import { PhoneDetailsHeader } from "@/features/phones/components/PhoneDetailsHeader";
import { PhoneImageGallery } from "@/features/phones/components/PhoneImageGallery";
import { PhoneDetailsSkeleton } from "@/features/phones/components/PhoneSkeletons";
import { PhoneSpecsSection } from "@/features/phones/components/PhoneSpecsSection";
import { ShopOffersSection } from "@/features/phones/components/ShopOffersSection";
import { useTheme } from "@/hooks/use-theme";
import { getApiErrorMessage } from "@/utils/apiError";
import {
  calculateDiscountPercent,
  calculateSavingsAmount,
  formatCurrencyPrice,
  formatPhoneCondition,
} from "@/utils/formatPrice";

export interface PhoneDetailsScreenProps {
  slug: string;
}

/**
 * Price-first product details screen highlighting the lowest brand-new price,
 * where to find the phone across verified shops, and full specifications.
 */
export function PhoneDetailsScreen({ slug }: PhoneDetailsScreenProps) {
  const router = useRouter();
  const theme = useTheme();

  const {
    data: phone,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetPhoneBySlugQuery(slug, { skip: slug.trim().length === 0 });

  if (isLoading) {
    return (
      <View style={[styles.screen, { backgroundColor: theme.background }]}>
        <PhoneDetailsHeader title="Loading..." />
        <ScrollView
          style={styles.screen}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.innerContainer}>
            <PhoneDetailsSkeleton />
          </View>
        </ScrollView>
      </View>
    );
  }

  if (isError || !phone) {
    return (
      <View style={[styles.screen, { backgroundColor: theme.background }]}>
        <PhoneDetailsHeader title="Phone Details" />
        <View style={styles.centered}>
          <View style={styles.errorContainer}>
            <StateNoticeCard
              variant={isError ? "error" : "empty"}
              title={isError ? "Unable to Load Phone" : "Phone Not Found"}
              description={getApiErrorMessage(
                error,
                "This smartphone listing could not be loaded right now.",
              )}
              secondaryActionLabel="Go Back"
              onSecondaryAction={() => router.back()}
              primaryActionLabel="Retry"
              onPrimaryAction={() => void refetch()}
            />
          </View>
        </View>
      </View>
    );
  }

  const unofficialPrice = phone.discountPrice ?? phone.price;
  const hasSeparateOfficialPrice = phone.discountPrice !== null;
  const discountPercent = calculateDiscountPercent(
    phone.price,
    phone.discountPrice,
  );
  const savingsAmount = calculateSavingsAmount(
    phone.price,
    phone.discountPrice,
  );
  const shareSummary = `${phone.brand} ${phone.name}\nUnofficial: ${formatCurrencyPrice(unofficialPrice, phone.currency)}${
    hasSeparateOfficialPrice
      ? `\nOfficial: ${formatCurrencyPrice(phone.price, phone.currency)}`
      : ""
  }`;

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <PhoneDetailsHeader
        brand={phone.brand}
        title={phone.name}
        shareMessage={shareSummary}
      />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={() => void refetch()}
            tintColor={theme.primary}
          />
        }
      >
        <View style={styles.innerContainer}>
          <PhoneImageGallery images={phone.images} phoneName={phone.name} />

          <View style={styles.detailsBody}>
            <View style={styles.badgeRow}>
              <View
                style={[
                  styles.pill,
                  { backgroundColor: theme.backgroundElement },
                ]}
              >
                <AppText variant="small" weight="bold" color={theme.primary}>
                  {phone.brand.toUpperCase()}
                </AppText>
              </View>

              <View
                style={[
                  styles.pill,
                  { backgroundColor: "rgba(5, 150, 105, 0.14)" },
                ]}
              >
                <AppText variant="small" weight="bold" color="#059669">
                  {formatPhoneCondition(phone.condition)}
                </AppText>
              </View>

              {discountPercent !== null ? (
                <View style={styles.savingsPill}>
                  <AppText
                    variant="small"
                    color="#047857"
                    style={styles.savingsPillText}
                  >
                    SAVE {discountPercent}%
                  </AppText>
                </View>
              ) : null}
            </View>

            <AppText variant="title" style={styles.phoneTitle}>
              {phone.name}
            </AppText>

            <AppCard
              variant="outlined"
              padding="sm"
              style={[styles.priceCompareCard, styles.lightShadow]}
            >
              <View style={styles.priceCompareHeader}>
                <AppText
                  variant="small"
                  weight="bold"
                  themeColor="textSecondary"
                >
                  PRICE COMPARISON
                </AppText>
                {savingsAmount !== null ? (
                  <View style={styles.savingsPill}>
                    <AppText
                      variant="small"
                      weight="bold"
                      color="#047857"
                      style={styles.savingsPillText}
                    >
                      Save {formatCurrencyPrice(savingsAmount, phone.currency)}
                    </AppText>
                  </View>
                ) : null}
              </View>

              <View style={styles.dualPriceRow}>
                <View
                  style={[
                    styles.priceBox,
                    styles.unofficialBox,
                    {
                      backgroundColor: theme.backgroundElement,
                      borderColor: theme.primary,
                    },
                  ]}
                >
                  <AppText variant="small" weight="bold" color={theme.primary}>
                    UNOFFICIAL PRICE
                  </AppText>
                  <AppText
                    variant="mid"
                    weight="bold"
                    color={theme.text}
                    numberOfLines={1}
                  >
                    {formatCurrencyPrice(unofficialPrice, phone.currency)}
                  </AppText>
                  <AppText
                    variant="small"
                    themeColor="textSecondary"
                    numberOfLines={1}
                  >
                    Brand New · Lowest
                  </AppText>
                </View>

                <View
                  style={[
                    styles.priceBox,
                    styles.unofficialBox,
                    {
                      backgroundColor: theme.backgroundElement,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <AppText
                    variant="small"
                    weight="bold"
                    color={theme.textSecondary}
                  >
                    OFFICIAL PRICE
                  </AppText>
                  <AppText
                    variant="mid"
                    weight="bold"
                    color={theme.text}
                    numberOfLines={1}
                  >
                    {hasSeparateOfficialPrice
                      ? formatCurrencyPrice(phone.price, phone.currency)
                      : "Not listed"}
                  </AppText>
                  <AppText
                    variant="small"
                    themeColor="textSecondary"
                    numberOfLines={1}
                  >
                    Regular retail
                  </AppText>
                </View>
              </View>

              <AppText variant="small" themeColor="textSecondary">
                Available at {phone.shops.length}{" "}
                {phone.shops.length === 1 ? "verified shop" : "verified shops"}{" "}
                · {phone.viewsCount} people checked this price
              </AppText>
            </AppCard>

            <ShopOffersSection
              shops={phone.shops}
              fallbackPrice={unofficialPrice}
              currency={phone.currency}
            />

            <AppCard
              variant="outlined"
              padding="sm"
              style={[styles.highlightsCard, styles.lightShadow]}
            >
              <AppText
                variant="small"
                weight="semibold"
                themeColor="textSecondary"
                style={styles.microLabel}
              >
                QUICK HIGHLIGHTS
              </AppText>
              <AppText variant="small" style={styles.shortSpec}>
                {phone.shortSpecification}
              </AppText>
            </AppCard>

            <PhoneSpecsSection
              specs={phone.specs}
              detailedSpecification={phone.detailedSpecification}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollContent: {
    alignItems: "center",
    paddingBottom: Spacing.six,
  },
  innerContainer: {
    width: "100%",
    maxWidth: MaxContentWidth,
    gap: Spacing.two,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.three,
  },
  errorContainer: {
    width: "100%",
    maxWidth: 420,
  },
  detailsBody: {
    paddingHorizontal: Spacing.two + 2,
    gap: Spacing.two,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  pill: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
    borderRadius: 5,
  },
  phoneTitle: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: "normal",
    fontSize: 21,
    lineHeight: 26,
  },
  lightShadow: {
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.035,
    shadowRadius: 2,
    elevation: 1,
  },
  priceCompareCard: {
    gap: 6,
    padding: 10,
  },
  priceCompareHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
  },
  savingsPill: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
    borderRadius: 5,
    backgroundColor: "rgba(16, 185, 129, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(5, 150, 105, 0.30)",
  },
  savingsPillText: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: "normal",
    letterSpacing: 0.15,
  },
  dualPriceRow: {
    flexDirection: "row",
    gap: 6,
  },
  priceBox: {
    flex: 1,
    paddingHorizontal: Spacing.two + 1,
    paddingVertical: 7,
    borderRadius: 6,
    borderWidth: 1,
    gap: 1.5,
  },
  unofficialBox: {
    borderWidth: 1.5,
  },
  highlightsCard: {
    padding: 10,
    gap: 3,
  },
  microLabel: {
    fontSize: 10,
    lineHeight: 13,
  },
  shortSpec: {
    fontSize: 12.5,
    lineHeight: 17,
  },
});
