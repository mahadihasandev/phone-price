import { memo } from "react";
import { StyleSheet, View } from "react-native";

import { AppCard, AppImage, AppText } from "@/components/shared";
import { PoppinsFonts } from "@/constants/theme";
import type { PhoneSummary } from "@/features/phones/types";
import { useTheme } from "@/hooks/use-theme";
import { formatCurrencyPrice } from "@/utils/formatPrice";

export interface CameraPhoneRowProps {
  phone: PhoneSummary;
  maxMp: number;
  lensCount: number;
  pricePerMp: number | null;
  onPress: (slug: string) => void;
}

/**
 * Compact 2-column Camera-first smartphone card featuring product photo,
 * prominent MP badge, camera setup summary, and equal Unofficial vs. Official prices.
 */
export const CameraPhoneRow = memo(function CameraPhoneRow({
  phone,
  maxMp,
  lensCount,
  pricePerMp,
  onPress,
}: CameraPhoneRowProps) {
  const theme = useTheme();
  const unofficialPrice = phone.discountPrice ?? phone.price;
  const hasSeparateOfficialPrice = phone.discountPrice !== null;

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

        <View style={styles.cameraPill}>
          <AppText variant="small" color={theme.primary} style={styles.cameraPillText}>
            {maxMp > 0 ? `${maxMp}MP` : "Camera"}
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
          {lensCount > 0 ? (
            <AppText
              variant="small"
              themeColor="textSecondary"
              numberOfLines={1}
              style={styles.lensText}
            >
              {lensCount} {lensCount === 1 ? "lens" : "lenses"}
            </AppText>
          ) : null}
        </View>

        <AppText variant="normal" numberOfLines={1} style={styles.titleText}>
          {phone.name}
        </AppText>

        {phone.camera ? (
          <AppText
            variant="small"
            themeColor="textSecondary"
            numberOfLines={1}
            style={styles.cameraSummaryText}
          >
            {phone.camera}
          </AppText>
        ) : null}

        <View style={styles.valueRow}>
          {pricePerMp !== null ? (
            <AppText
              variant="small"
              color="#047857"
              numberOfLines={1}
              style={styles.perMpText}
            >
              {formatCurrencyPrice(pricePerMp, phone.currency)}/MP
            </AppText>
          ) : null}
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
            style={styles.priceValue}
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
            style={styles.priceValue}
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
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  imageStage: {
    height: 98,
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 6,
    paddingHorizontal: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    position: "relative",
    overflow: "hidden",
  },
  heroImage: {
    width: "78%",
    height: 82,
  },
  cameraPill: {
    position: "absolute",
    top: 5,
    left: 5,
    paddingHorizontal: 5.5,
    paddingVertical: 1.5,
    borderRadius: 4,
    backgroundColor: "rgba(37, 99, 235, 0.10)",
  },
  cameraPillText: {
    fontFamily: PoppinsFonts.bold,
    fontWeight: "normal",
    fontSize: 9.5,
    lineHeight: 12,
  },
  body: {
    paddingHorizontal: 7,
    paddingTop: 5,
    paddingBottom: 6,
    gap: 2,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 4,
  },
  brandText: {
    fontFamily: PoppinsFonts.bold,
    fontWeight: "normal",
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 0.4,
  },
  lensText: {
    fontFamily: PoppinsFonts.medium,
    fontWeight: "normal",
    fontSize: 9,
    lineHeight: 12,
  },
  titleText: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: "normal",
    fontSize: 12.5,
    lineHeight: 16,
  },
  cameraSummaryText: {
    fontFamily: PoppinsFonts.medium,
    fontWeight: "normal",
    fontSize: 9.5,
    lineHeight: 13,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  perMpText: {
    fontFamily: PoppinsFonts.bold,
    fontWeight: "normal",
    fontSize: 9.5,
    lineHeight: 13,
  },
  priceStrip: {
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    gap: 2.5,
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
  priceValue: {
    fontFamily: PoppinsFonts.bold,
    fontWeight: "normal",
    fontSize: 11.5,
    lineHeight: 14,
  },
});
