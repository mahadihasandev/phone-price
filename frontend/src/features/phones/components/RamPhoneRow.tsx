import { memo } from "react";
import { StyleSheet, View } from "react-native";

import { AppCard, AppImage, AppText } from "@/components/shared";
import { PoppinsFonts } from "@/constants/theme";
import type { PhoneSummary } from "@/features/phones/types";
import { useTheme } from "@/hooks/use-theme";
import { formatCurrencyPrice } from "@/utils/formatPrice";

export interface RamPhoneRowProps {
  phone: PhoneSummary;
  ramGb: number;
  pricePerGb: number | null;
  onPress: (slug: string) => void;
}

/**
 * Compact 2-column RAM-first smartphone card featuring studio product photo,
 * prominent RAM pill, cost-per-GB value, and Unofficial vs. Official price comparison.
 */
export const RamPhoneRow = memo(function RamPhoneRow({
  phone,
  ramGb,
  pricePerGb,
  onPress,
}: RamPhoneRowProps) {
  const theme = useTheme();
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
      <View
        style={[
          styles.imageStage,
          { backgroundColor: theme.surface, borderBottomColor: theme.border },
        ]}
      >
        <AppImage
          source={phone.primaryImage?.url}
          contentFit="contain"
          containerStyle={[styles.heroImage, { backgroundColor: theme.surface }]}
        />

        <View style={styles.ramPill}>
          <AppText variant="small" color={theme.primary} style={styles.ramPillText}>
            {ramGb > 0 ? `${ramGb}GB RAM` : "N/A RAM"}
          </AppText>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.metaRow}>
          <AppText
            variant="small"
            color={theme.primary}
            numberOfLines={1}
            style={styles.brandText}
          >
            {phone.brand.toUpperCase()}
          </AppText>
          {phone.storage ? (
            <AppText
              variant="small"
              themeColor="textSecondary"
              numberOfLines={1}
              style={styles.storageText}
            >
              {phone.storage}
            </AppText>
          ) : null}
        </View>

        <AppText variant="normal" numberOfLines={1} style={styles.titleText}>
          {phone.name}
        </AppText>

        <View style={styles.valueRow}>
          {pricePerGb !== null ? (
            <AppText
              variant="small"
              color="#047857"
              numberOfLines={1}
              style={styles.perGbText}
            >
              {formatCurrencyPrice(pricePerGb, phone.currency)}/GB
            </AppText>
          ) : null}
          <AppText
            variant="small"
            themeColor="textSecondary"
            numberOfLines={1}
            style={styles.shopText}
          >
            {shopCount > 0 ? `· ${shopCount} shops` : "· Brand New"}
          </AppText>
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
        <View style={styles.priceLine}>
          <AppText
            variant="small"
            color={theme.primary}
            numberOfLines={1}
            style={styles.priceLabel}
          >
            UNOFFICIAL
          </AppText>
          <AppText
            variant="small"
            color={theme.text}
            numberOfLines={1}
            style={styles.unofficialPrice}
          >
            {formatCurrencyPrice(unofficialPrice, phone.currency)}
          </AppText>
        </View>

        <View style={styles.priceLine}>
          <AppText
            variant="small"
            themeColor="textSecondary"
            numberOfLines={1}
            style={styles.priceLabel}
          >
            OFFICIAL
          </AppText>
          <AppText
            variant="small"
            color={theme.text}
            numberOfLines={1}
            style={styles.officialPrice}
          >
            {hasSeparateOfficialPrice
              ? formatCurrencyPrice(phone.price, phone.currency)
              : "Not listed"}
          </AppText>
        </View>
      </View>
    </AppCard>
  );
});

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 7,
  },
  imageStage: {
    height: 98,
    paddingTop: 22,
    paddingBottom: 6,
    paddingHorizontal: 8,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    position: "relative",
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  ramPill: {
    position: "absolute",
    top: 5,
    left: 5,
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 4,
    backgroundColor: "rgba(32, 138, 239, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(32, 138, 239, 0.30)",
  },
  ramPillText: {
    fontFamily: PoppinsFonts.bold,
    fontWeight: "normal",
    fontSize: 9.5,
    lineHeight: 12,
  },
  body: {
    paddingHorizontal: 7,
    paddingVertical: 6,
    gap: 2,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 4,
  },
  brandText: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: "normal",
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 0.3,
  },
  storageText: {
    fontSize: 9.5,
    lineHeight: 12,
  },
  titleText: {
    fontFamily: PoppinsFonts.medium,
    fontWeight: "normal",
    fontSize: 12.5,
    lineHeight: 16,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  perGbText: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: "normal",
    fontSize: 10,
    lineHeight: 13,
  },
  shopText: {
    fontSize: 9.5,
    lineHeight: 13,
    flex: 1,
  },
  priceStrip: {
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    gap: 2,
  },
  priceLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 4,
  },
  priceLabel: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: "normal",
    fontSize: 8.5,
    lineHeight: 11,
  },
  unofficialPrice: {
    fontFamily: PoppinsFonts.bold,
    fontWeight: "normal",
    fontSize: 11.5,
    lineHeight: 14,
  },
  officialPrice: {
    fontFamily: PoppinsFonts.bold,
    fontWeight: "normal",
    fontSize: 11.5,
    lineHeight: 14,
  },
});
