import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { AppCard, AppIcon, AppImage, AppText, StateNoticeCard } from '@/components/shared';
import { MaxContentWidth, PoppinsFonts, Spacing } from '@/constants/theme';
import { DEFAULT_PHONES_QUERY, useGetPhonesQuery } from '@/features/phones/api';
import { getPhoneCollectionMeta } from '@/features/phones/collections';
import { PhoneDetailsHeader } from '@/features/phones/components/PhoneDetailsHeader';
import { HomePriceListSkeleton } from '@/features/phones/components/PhoneSkeletons';
import type { PhoneCollectionKind, PhoneSortOption, PhoneSummary } from '@/features/phones/types';
import { useResolvedColorScheme } from '@/hooks/use-resolved-color-scheme';
import { useTheme } from '@/hooks/use-theme';
import { getApiErrorMessage } from '@/utils/apiError';
import {
  calculateDiscountPercent,
  calculateSavingsAmount,
  formatCurrencyPrice,
} from '@/utils/formatPrice';

const COLLECTION_SORTS: readonly { label: string; value: PhoneSortOption }[] = [
  { label: 'Recommended', value: 'latest' },
  { label: 'Lowest Price', value: 'price_asc' },
  { label: 'Popular', value: 'most_visited' },
];

function getRankTagLabel(
  kind: PhoneCollectionKind,
  rank: number,
  phone: PhoneSummary
): string {
  if (kind === 'budget') {
    return rank === 1 ? 'Lowest Price #1' : `Budget Pick #${rank}`;
  }
  if (kind === 'reasonable') {
    return phone.isFeatured ? 'Featured Sweet Spot' : `Balanced Pick #${rank}`;
  }
  return rank === 1 ? 'Best Value / Taka' : `Value Rank #${rank}`;
}

/**
 * Curated smartphone collection list screen opened when tapping any Home promo banner
 * (Top Value for Money, Lowest Priced Phones, Reasonable Price Picks).
 */
export function CollectionPhonesScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ kind?: string }>();
  const theme = useTheme();
  const scheme = useResolvedColorScheme();
  const isDark = scheme === 'dark';

  const collectionMeta = getPhoneCollectionMeta(params.kind);
  const [selectedSort, setSelectedSort] = useState<PhoneSortOption>('latest');

  const {
    data: phonesPage,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetPhonesQuery({
    collection: collectionMeta.kind,
    sort: selectedSort,
    perPage: DEFAULT_PHONES_QUERY.perPage,
  });

  const handleOpenPhone = useCallback(
    (slug: string) => {
      router.push({
        pathname: '/phones/[slug]',
        params: { slug },
      });
    },
    [router]
  );

  const phones = phonesPage?.items ?? [];
  const sortTrackBg = isDark ? '#1D1F25' : '#EEF0F6';

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <PhoneDetailsHeader
        brand={collectionMeta.badge}
        title={collectionMeta.title}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={() => void refetch()}
            tintColor={theme.primary}
          />
        }>
        <View style={styles.paddedRow}>
          <View
            style={[
              styles.heroCard,
              { backgroundColor: collectionMeta.gradientStart },
            ]}>
            <View
              pointerEvents="none"
              style={[
                styles.heroAccentWash,
                { backgroundColor: collectionMeta.gradientEnd },
              ]}
            />
            <View
              pointerEvents="none"
              style={[styles.heroOrb, { backgroundColor: collectionMeta.orbColor }]}
            />

            <View style={styles.heroTopRow}>
              <View
                style={[
                  styles.heroPill,
                  { backgroundColor: collectionMeta.badgeBg },
                ]}>
                <AppIcon
                  name={collectionMeta.icon}
                  size={12}
                  weight="bold"
                  color={collectionMeta.badgeText}
                />
                <AppText
                  variant="small"
                  color={collectionMeta.badgeText}
                  style={styles.heroPillText}>
                  {collectionMeta.badge}
                </AppText>
              </View>

              <View style={styles.countBadge}>
                <AppText variant="small" color="#FFFFFF" style={styles.countText}>
                  {phones.length} {phones.length === 1 ? 'model' : 'models'}
                </AppText>
              </View>
            </View>

            <AppText variant="mid" color="#FFFFFF" style={styles.heroTitle}>
              {collectionMeta.title}
            </AppText>
            <AppText
              variant="small"
              color="rgba(255, 255, 255, 0.82)"
              style={styles.heroDesc}>
              {collectionMeta.heroDescription}
            </AppText>
          </View>
        </View>

        <View style={styles.paddedRow}>
          <View style={[styles.sortTrack, { backgroundColor: sortTrackBg }]}>
            {COLLECTION_SORTS.map((option) => {
              const isSelected = selectedSort === option.value;
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => setSelectedSort(option.value)}
                  style={({ pressed }) => [
                    styles.sortTab,
                    isSelected && [
                      styles.sortTabActive,
                      { backgroundColor: theme.surface },
                    ],
                    pressed && styles.pressed,
                  ]}>
                  <AppText
                    variant="small"
                    color={isSelected ? theme.primary : theme.textSecondary}
                    style={isSelected ? styles.sortTextActive : styles.sortText}>
                    {option.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>

        {isLoading ? (
          <View style={styles.paddedRow}>
            <HomePriceListSkeleton />
          </View>
        ) : isError ? (
          <View style={styles.paddedRow}>
            <StateNoticeCard
              variant="error"
              title="Could Not Load Collection"
              description={getApiErrorMessage(
                error,
                'Check your connection and make sure the Laravel server is reachable.'
              )}
              primaryActionLabel="Try Again"
              onPrimaryAction={() => void refetch()}
            />
          </View>
        ) : phones.length === 0 ? (
          <View style={styles.paddedRow}>
            <StateNoticeCard
              variant="empty"
              title="No Phones In This Collection"
              description="No published smartphones currently match this curated price list."
              primaryActionLabel="Refresh"
              onPrimaryAction={() => void refetch()}
            />
          </View>
        ) : (
          phones.map((phone, index) => {
            const rank = index + 1;
            const isTopThree = rank <= 3;
            const discountPercent = calculateDiscountPercent(
              phone.price,
              phone.discountPrice
            );
            const savingsAmount = calculateSavingsAmount(
              phone.price,
              phone.discountPrice
            );
            const unofficialPrice = phone.discountPrice ?? phone.price;
            const hasOfficialDiff = phone.discountPrice !== null;

            return (
              <View key={phone.id} style={[styles.paddedRow, styles.cardItem]}>
                <AppCard
                  variant="outlined"
                  padding="none"
                  onPress={() => handleOpenPhone(phone.slug)}
                  style={styles.card}>
                  <View style={styles.cardTop}>
                    <View
                      style={[
                        styles.thumbWrap,
                        { backgroundColor: theme.surface, borderColor: theme.border },
                      ]}>
                      <AppImage
                        source={phone.primaryImage?.url}
                        contentFit="contain"
                        containerStyle={[styles.thumbImage, { backgroundColor: theme.surface }]}
                      />
                      <View
                        style={[
                          styles.rankCornerBadge,
                          {
                            backgroundColor: isTopThree
                              ? collectionMeta.gradientEnd
                              : theme.backgroundElement,
                          },
                        ]}>
                        <AppText
                          variant="small"
                          color={isTopThree ? '#FFFFFF' : theme.textSecondary}
                          style={styles.rankBadgeText}>
                          #{rank}
                        </AppText>
                      </View>
                      {discountPercent !== null ? (
                        <View style={styles.discountBadge}>
                          <AppText
                            variant="small"
                            color="#FFFFFF"
                            style={styles.discountBadgeText}>
                            -{discountPercent}%
                          </AppText>
                        </View>
                      ) : null}
                    </View>

                    <View style={styles.infoCol}>
                      <View style={styles.badgeRow}>
                        <AppText
                          variant="small"
                          color={theme.primary}
                          numberOfLines={1}
                          style={styles.brandText}>
                          {phone.brand.toUpperCase()}
                        </AppText>
                        <View
                          style={[
                            styles.highlightChip,
                            {
                              backgroundColor: isDark
                                ? 'rgba(96, 165, 250, 0.16)'
                                : '#EFF6FF',
                            },
                          ]}>
                          <AppText
                            variant="small"
                            color={theme.primary}
                            numberOfLines={1}
                            style={styles.highlightText}>
                            {getRankTagLabel(collectionMeta.kind, rank, phone)}
                          </AppText>
                        </View>
                      </View>

                      <AppText variant="normal" numberOfLines={1} style={styles.phoneTitle}>
                        {phone.name}
                      </AppText>

                      <View style={styles.specsRow}>
                        {phone.ram ? (
                          <View
                            style={[
                              styles.specChip,
                              { backgroundColor: theme.backgroundElement },
                            ]}>
                            <AppText
                              variant="small"
                              themeColor="textSecondary"
                              style={styles.specText}>
                              {phone.ram} RAM
                            </AppText>
                          </View>
                        ) : null}
                        {phone.storage ? (
                          <View
                            style={[
                              styles.specChip,
                              { backgroundColor: theme.backgroundElement },
                            ]}>
                            <AppText
                              variant="small"
                              themeColor="textSecondary"
                              style={styles.specText}>
                              {phone.storage}
                            </AppText>
                          </View>
                        ) : null}
                        {savingsAmount !== null ? (
                          <View style={styles.saveChip}>
                            <AppText
                              variant="small"
                              color="#047857"
                              style={styles.saveChipText}>
                              Save {formatCurrencyPrice(savingsAmount, phone.currency)}
                            </AppText>
                          </View>
                        ) : null}
                      </View>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.priceFooter,
                      {
                        borderTopColor: theme.border,
                        backgroundColor: isDark
                          ? 'rgba(255, 255, 255, 0.03)'
                          : '#F8FAFC',
                      },
                    ]}>
                    <View style={styles.pricePair}>
                      <View>
                        <AppText
                          variant="small"
                          themeColor="textSecondary"
                          style={styles.priceLabel}>
                          Unofficial Price
                        </AppText>
                        <AppText
                          variant="normal"
                          color={theme.primary}
                          style={styles.pricePrimary}>
                          {formatCurrencyPrice(unofficialPrice, phone.currency)}
                        </AppText>
                      </View>

                      {hasOfficialDiff ? (
                        <View style={[styles.officialCol, { borderLeftColor: theme.border }]}>
                          <AppText
                            variant="small"
                            themeColor="textSecondary"
                            style={styles.priceLabel}>
                            Official Price
                          </AppText>
                          <AppText
                            variant="normal"
                            color={theme.text}
                            style={styles.priceOfficial}>
                            {formatCurrencyPrice(phone.price, phone.currency)}
                          </AppText>
                        </View>
                      ) : null}
                    </View>

                    <View style={styles.actionPill}>
                      <AppText
                        variant="small"
                        color={theme.primary}
                        style={styles.actionPillText}>
                        Details
                      </AppText>
                      <AppIcon
                        name={{
                          ios: 'chevron.right',
                          android: 'chevron_right',
                          web: 'chevron_right',
                        }}
                        size={13}
                        color={theme.primary}
                      />
                    </View>
                  </View>
                </AppCard>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
  },
  scrollView: {
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  listContent: {
    paddingTop: Spacing.two,
    paddingBottom: 32,
    gap: 10,
  },
  paddedRow: {
    paddingHorizontal: Spacing.two + 2,
  },
  heroCard: {
    borderRadius: 14,
    padding: 16,
    overflow: 'hidden',
    position: 'relative',
    gap: 6,
  },
  heroAccentWash: {
    position: 'absolute',
    top: -30,
    right: -20,
    width: '60%',
    height: 200,
    borderTopLeftRadius: 90,
    opacity: 0.72,
  },
  heroOrb: {
    position: 'absolute',
    bottom: -36,
    right: 24,
    width: 110,
    height: 110,
    borderRadius: 999,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  heroPillText: {
    fontFamily: PoppinsFonts.bold,
    fontWeight: 'normal',
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 0.4,
  },
  countBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  countText: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: 'normal',
    fontSize: 10.5,
    lineHeight: 13,
  },
  heroTitle: {
    fontFamily: PoppinsFonts.bold,
    fontWeight: 'normal',
    fontSize: 20,
    lineHeight: 26,
    marginTop: 2,
  },
  heroDesc: {
    fontFamily: PoppinsFonts.medium,
    fontWeight: 'normal',
    fontSize: 12,
    lineHeight: 17,
  },
  sortTrack: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    padding: 3,
    gap: 3,
  },
  sortTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 8,
  },
  sortTabActive: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  sortText: {
    fontFamily: PoppinsFonts.medium,
    fontWeight: 'normal',
    fontSize: 11.5,
    lineHeight: 15,
  },
  sortTextActive: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: 'normal',
    fontSize: 11.5,
    lineHeight: 15,
  },
  cardItem: {
    marginBottom: 0,
  },
  card: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    gap: 11,
  },
  thumbWrap: {
    width: 68,
    height: 78,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 5,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  rankCornerBadge: {
    position: 'absolute',
    top: -4,
    left: -4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 7,
  },
  rankBadgeText: {
    fontFamily: PoppinsFonts.bold,
    fontWeight: 'normal',
    fontSize: 10,
    lineHeight: 13,
  },
  discountBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: '#EF4444',
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 6,
  },
  discountBadgeText: {
    fontFamily: PoppinsFonts.bold,
    fontWeight: 'normal',
    fontSize: 9.5,
    lineHeight: 12,
  },
  infoCol: {
    flex: 1,
    gap: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  brandText: {
    fontFamily: PoppinsFonts.bold,
    fontWeight: 'normal',
    fontSize: 10.5,
    lineHeight: 14,
    letterSpacing: 0.4,
  },
  highlightChip: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    maxWidth: '64%',
  },
  highlightText: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: 'normal',
    fontSize: 10,
    lineHeight: 13,
  },
  phoneTitle: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: 'normal',
    fontSize: 14.5,
    lineHeight: 19,
  },
  specsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 5,
    marginTop: 1,
  },
  specChip: {
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  specText: {
    fontFamily: PoppinsFonts.medium,
    fontWeight: 'normal',
    fontSize: 10.5,
    lineHeight: 13,
  },
  saveChip: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  saveChipText: {
    fontFamily: PoppinsFonts.bold,
    fontWeight: 'normal',
    fontSize: 10,
    lineHeight: 13,
  },
  priceFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  pricePair: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  priceLabel: {
    fontFamily: PoppinsFonts.medium,
    fontWeight: 'normal',
    fontSize: 9.5,
    lineHeight: 12,
  },
  pricePrimary: {
    fontFamily: PoppinsFonts.bold,
    fontWeight: 'normal',
    fontSize: 14.5,
    lineHeight: 19,
  },
  officialCol: {
    borderLeftWidth: StyleSheet.hairlineWidth,
    paddingLeft: 12,
  },
  priceOfficial: {
    fontFamily: PoppinsFonts.bold,
    fontWeight: 'normal',
    fontSize: 14.5,
    lineHeight: 19,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  actionPillText: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: 'normal',
    fontSize: 11.5,
    lineHeight: 15,
  },
  pressed: {
    opacity: 0.78,
  },
});
