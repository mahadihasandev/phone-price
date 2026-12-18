import { memo } from "react";
import { StyleSheet, View } from "react-native";

import { AppCard, AppIcon, AppImage, AppText } from "@/components/shared";
import { PoppinsFonts, Spacing } from "@/constants/theme";
import type { PhoneSummary } from "@/features/phones/types";
import { useTheme } from "@/hooks/use-theme";
import {
  calculateDiscountPercent,
  calculateSavingsAmount,
  formatCurrencyPrice,
} from "@/utils/formatPrice";

export interface PhonePriceRowProps {
  phone: PhoneSummary;
  onPress: (slug: string) => void;
}

/**
 * Compact, sharp-edged smartphone price row comparing Unofficial vs. Official prices
 * with quick specs, savings indicator, and shop availability.
 */
export const PhonePriceRow = memo(function PhonePriceRow({
  phone,
  onPress,
}: PhonePriceRowProps) {
  const theme = useTheme();
  const discountPercent = calculateDiscountPercent(
    phone.price,
    phone.discountPrice,
  );
  const savingsAmount = calculateSavingsAmount(
    phone.price,
    phone.discountPrice,
  );
  const unofficialPrice = phone.discountPrice ?? phone.price;
  const hasSeparateOfficialPrice = phone.discountPrice !== null;
  const shopCount = phone.shopsCount ?? 0;

  return (
    <AppCard
      variant="outlined"
      padding="none"
      onPress={() => onPress(phone.slug)}
      style={styles.card}
    >
      <View style={styles.topRow}>
        <View
          style={[
            styles.thumbWrap,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <AppImage
            source={phone.primaryImage?.url}
            contentFit="contain"
            containerStyle={[styles.thumbImage, { backgroundColor: theme.surface }]}
          />
          {discountPercent !== null ? (
            <View style={styles.saveBadge}>
              <AppText
                variant="small"
                weight="bold"
                color="#FFFFFF"
                style={styles.microBadgeText}
              >
                -{discountPercent}%
              </AppText>
            </View>
          ) : null}
        </View>

        <View style={styles.infoCol}>
          <View style={styles.metaLine}>
            <AppText
              variant="small"
              weight="bold"
              color={theme.primary}
              numberOfLines={1}
              style={styles.metaText}
            >
              {phone.brand.toUpperCase()}
            </AppText>
            {phone.ram && phone.storage ? (
              <View
                style={[
                  styles.specTag,
                  { backgroundColor: theme.backgroundElement },
                ]}
              >
                <AppText
                  variant="small"
                  weight="semibold"
                  themeColor="textSecondary"
                  numberOfLines={1}
                  style={styles.microText}
                >
                  {phone.ram}/{phone.storage}
                </AppText>
              </View>
            ) : null}
            {savingsAmount !== null ? (
              <View style={styles.savingsTag}>
                <AppText
                  variant="small"
                  weight="bold"
                  color="#047857"
                  numberOfLines={1}
                  style={styles.savingsText}
                >
                  Save {formatCurrencyPrice(savingsAmount, phone.currency)}
                </AppText>
              </View>
            ) : null}
          </View>

          <View style={styles.titleRow}>
            <AppText
              variant="normal"
              numberOfLines={1}
              style={styles.titleText}
            >
              {phone.name}
            </AppText>
            <View style={styles.shopInline}>
              <AppIcon
                name={{
                  ios: "mappin.and.ellipse",
                  android: "location_on",
                  web: "location_on",
                }}
                size={10}
                color={theme.textSecondary}
              />
              <AppText
                variant="small"
                themeColor="textSecondary"
                numberOfLines={1}
                style={styles.shopText}
              >
                {shopCount > 0
                  ? `${shopCount} ${shopCount === 1 ? "shop" : "shops"} · Brand New`
                  : "Brand New"}
              </AppText>
            </View>
          </View>
        </View>
      </View>

      <View
        style={[
          styles.priceStrip,
          {
            backgroundColor: theme.backgroundElement,
            borderTopColor: theme.border,
          },
        ]}
      >
        <View style={styles.priceCell}>
          <AppText
            variant="small"
            weight="bold"
            color={theme.primary}
            numberOfLines={1}
            style={styles.priceLabel}
          >
            UNOFFICIAL
          </AppText>
          <AppText
            variant="normal"
            weight="bold"
            color={theme.text}
            numberOfLines={1}
            style={styles.unofficialPrice}
          >
            {formatCurrencyPrice(unofficialPrice, phone.currency)}
          </AppText>
        </View>

        <View
          style={[styles.priceDivider, { backgroundColor: theme.border }]}
        />

        <View style={styles.priceCell}>
          <AppText
            variant="small"
            weight="bold"
            color={theme.textSecondary}
            numberOfLines={1}
            style={styles.priceLabel}
          >
            OFFICIAL
          </AppText>
          <AppText
            variant="normal"
            weight="bold"
            color={theme.text}
            numberOfLines={1}
            style={styles.officialPrice}
          >
            {hasSeparateOfficialPrice
              ? formatCurrencyPrice(phone.price, phone.currency)
              : "Not listed"}
          </AppText>
        </View>

        <View
          style={[
            styles.chevronBox,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <AppIcon
            name={{
              ios: "chevron.right",
              android: "chevron_right",
              web: "chevron_right",
            }}
            size={12}
            weight="bold"
            color={theme.primary}
          />
        </View>
      </View>
    </AppCard>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: 7,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.two,
    paddingVertical: 6,
    gap: Spacing.two,
  },
  thumbWrap: {
    width: 38,
    height: 44,
    borderRadius: 5,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 2,
    overflow: "hidden",
    position: "relative",
  },
  thumbImage: {
    width: "100%",
    height: "100%",
  },
  saveBadge: {
    position: "absolute",
    top: 2,
    left: 2,
    paddingHorizontal: 3,
    paddingVertical: 0.5,
    borderRadius: 3,
    backgroundColor: "#059669",
  },
  microBadgeText: {
    fontSize: 9,
    lineHeight: 11,
  },
  infoCol: {
    flex: 1,
    gap: 1.5,
  },
  metaLine: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 4,
  },
  metaText: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: "normal",
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.4,
  },
  microText: {
    fontSize: 10,
    lineHeight: 13,
  },
  specTag: {
    paddingHorizontal: 4,
    paddingVertical: 0.5,
    borderRadius: 3,
  },
  savingsTag: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    backgroundColor: "rgba(16, 185, 129, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(5, 150, 105, 0.30)",
  },
  savingsText: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: "normal",
    fontSize: 10.5,
    lineHeight: 13,
    letterSpacing: 0.15,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  titleText: {
    flex: 1,
    fontFamily: PoppinsFonts.medium,
    fontWeight: "normal",
    fontSize: 14,
    lineHeight: 18,
  },
  shopInline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    flexShrink: 0,
  },
  shopText: {
    fontSize: 10,
    lineHeight: 13,
  },
  priceStrip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.two,
    paddingVertical: 4.5,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    gap: Spacing.two,
  },
  priceCell: {
    flex: 1,
    gap: 0.5,
  },
  priceLabel: {
    fontSize: 9.5,
    lineHeight: 12,
  },
  unofficialPrice: {
    fontSize: 13,
    lineHeight: 16,
  },
  officialPrice: {
    fontSize: 13,
    lineHeight: 16,
  },
  priceDivider: {
    width: StyleSheet.hairlineWidth,
    height: 22,
  },
  chevronBox: {
    width: 22,
    height: 22,
    borderRadius: 5,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
});
