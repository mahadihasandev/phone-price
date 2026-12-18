import { useMemo } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { AppButton, AppCard, AppIcon, AppText } from '@/components/shared';
import { Spacing } from '@/constants/theme';
import type { PhoneShopReference } from '@/features/phones/types';
import { useTheme } from '@/hooks/use-theme';
import { formatCurrencyPrice } from '@/utils/formatPrice';

export interface ShopOffersSectionProps {
  shops: readonly PhoneShopReference[];
  fallbackPrice: string;
  currency: string;
}

/**
 * Displays where to find the phone, sorted by lowest shop price first
 * with the best-priced shop highlighted.
 */
export function ShopOffersSection({ shops, fallbackPrice, currency }: ShopOffersSectionProps) {
  const theme = useTheme();

  const sortedShops = useMemo(() => {
    const parsePrice = (raw: string | null): number => {
      const value = Number.parseFloat(raw ?? fallbackPrice);
      return Number.isFinite(value) ? value : Number.MAX_SAFE_INTEGER;
    };

    return [...shops].sort((a, b) => parsePrice(a.shopPrice) - parsePrice(b.shopPrice));
  }, [shops, fallbackPrice]);

  const handleOpenShop = async (url: string | null) => {
    if (!url) {
      return;
    }

    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) {
      await Linking.openURL(url);
    }
  };

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <View style={styles.titleCol}>
          <AppText variant="mid" weight="bold">
            Where to Find This Phone
          </AppText>
          <AppText variant="small" themeColor="textSecondary">
            Sorted by lowest price first
          </AppText>
        </View>

        <View style={[styles.countPill, { backgroundColor: theme.backgroundElement }]}>
          <AppText variant="small" weight="semibold" color={theme.primary}>
            {shops.length} {shops.length === 1 ? 'Shop' : 'Shops'}
          </AppText>
        </View>
      </View>

      {sortedShops.length === 0 ? (
        <AppCard variant="filled" padding="md">
          <AppText variant="small" themeColor="textSecondary">
            No shop locations listed for this phone yet.
          </AppText>
        </AppCard>
      ) : (
        <View style={styles.list}>
          {sortedShops.map((shop, index) => {
            const effectiveShopPrice = shop.shopPrice ?? fallbackPrice;
            const targetUrl = shop.productUrl ?? shop.websiteUrl;
            const isBestPrice = index === 0;

            return (
              <AppCard
                key={shop.id}
                variant="outlined"
                padding="sm"
                style={[
                  styles.shopCard,
                  isBestPrice && { borderColor: '#059669', borderWidth: 1.5 },
                ]}>
                <View style={styles.shopTop}>
                  <View style={styles.shopInfo}>
                    <View style={styles.shopTitleRow}>
                      <AppText variant="normal" weight="bold" numberOfLines={1}>
                        {shop.name}
                      </AppText>
                      {isBestPrice ? (
                        <View style={styles.bestPriceBadge}>
                          <AppText variant="small" weight="bold" color="#FFFFFF">
                            LOWEST PRICE
                          </AppText>
                        </View>
                      ) : null}
                      {shop.isVerified ? (
                        <View style={[styles.verifiedBadge, { backgroundColor: theme.backgroundElement }]}>
                          <AppText variant="small" weight="bold" color={theme.primary}>
                            Verified
                          </AppText>
                        </View>
                      ) : null}
                    </View>

                    {shop.location ? (
                      <AppText variant="small" themeColor="textSecondary" numberOfLines={1}>
                        Location: {shop.location}
                      </AppText>
                    ) : null}
                  </View>

                  <View
                    style={[
                      styles.stockBadge,
                      {
                        backgroundColor: shop.inStock
                          ? 'rgba(5, 150, 105, 0.14)'
                          : 'rgba(229, 72, 77, 0.14)',
                      },
                    ]}>
                    <AppText
                      variant="small"
                      weight="semibold"
                      color={shop.inStock ? '#059669' : theme.danger}>
                      {shop.inStock ? 'Available' : 'Out of Stock'}
                    </AppText>
                  </View>
                </View>

                <View style={styles.shopBottom}>
                  <View style={styles.priceCol}>
                    <AppText variant="mid" weight="bold" color={isBestPrice ? '#059669' : theme.primary}>
                      {formatCurrencyPrice(effectiveShopPrice, currency)}
                    </AppText>
                    {shop.notes ? (
                      <AppText variant="small" themeColor="textSecondary" numberOfLines={1}>
                        {shop.notes}
                      </AppText>
                    ) : null}
                  </View>

                  {targetUrl ? (
                    <AppButton
                      label="Go to Shop"
                      size="sm"
                      variant="primary"
                      rightIcon={
                        <AppIcon
                          name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                          size={13}
                          color={theme.primaryForeground}
                        />
                      }
                      onPress={() => {
                        void handleOpenShop(targetUrl);
                      }}
                    />
                  ) : null}
                </View>
              </AppCard>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 6,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  titleCol: {
    flex: 1,
    gap: 1,
  },
  countPill: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
    borderRadius: 5,
  },
  list: {
    gap: 5,
  },
  shopCard: {
    gap: 6,
    padding: 9,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.035,
    shadowRadius: 2,
    elevation: 1,
  },
  shopTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  shopInfo: {
    flex: 1,
    gap: 3,
  },
  shopTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one + 2,
    flexWrap: 'wrap',
  },
  bestPriceBadge: {
    paddingHorizontal: Spacing.two - 2,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: '#059669',
  },
  verifiedBadge: {
    paddingHorizontal: Spacing.two - 2,
    paddingVertical: 2,
    borderRadius: 4,
  },
  stockBadge: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
    borderRadius: 5,
  },
  shopBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  priceCol: {
    flex: 1,
    gap: 2,
  },
});
