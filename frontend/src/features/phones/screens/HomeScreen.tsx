import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { StateNoticeCard } from '@/components/shared';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import {
  DEFAULT_PHONES_QUERY,
  useGetBrandsQuery,
  useGetPhonesQuery,
} from '@/features/phones/api';
import { BrandFilterBar } from '@/features/phones/components/BrandFilterBar';
import { BrandImageSlider } from '@/features/phones/components/BrandImageSlider';
import { HomePromoBanner } from '@/features/phones/components/HomePromoBanner';
import { PhonePriceRow } from '@/features/phones/components/PhonePriceRow';
import {
  BrandSliderSkeleton,
  HomePriceListSkeleton,
} from '@/features/phones/components/PhoneSkeletons';
import type { PhoneCollectionKind, PhoneSortOption } from '@/features/phones/types';
import { useTheme } from '@/hooks/use-theme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectSelectedBrand,
  setSelectedBrand,
} from '@/store/slices/appSlice';
import { getApiErrorMessage } from '@/utils/apiError';

/**
 * Unofficial & Official smartphone price-finder home screen featuring
 * brand logo slider, sticky segmented sort bar, shimmer skeletons, and polished states.
 */
export function HomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const selectedBrand = useAppSelector(selectSelectedBrand);

  const [selectedSort, setSelectedSort] = useState<PhoneSortOption>('price_asc');

  const { data: brands = [], isLoading: isBrandsLoading } = useGetBrandsQuery();

  const {
    data: phonesPage,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetPhonesQuery({
    brand: selectedBrand ?? undefined,
    sort: selectedSort,
    perPage: DEFAULT_PHONES_QUERY.perPage,
  });

  const handleOpenCollection = useCallback(
    (kind: PhoneCollectionKind) => {
      router.push({
        pathname: '/collections/[kind]',
        params: { kind },
      });
    },
    [router]
  );

  const handleOpenPhone = useCallback(
    (slug: string) => {
      router.push({
        pathname: '/phones/[slug]',
        params: { slug },
      });
    },
    [router]
  );

  const handleResetFilters = useCallback(() => {
    dispatch(setSelectedBrand(null));
  }, [dispatch]);

  const phones = phonesPage?.items ?? [];
  const hasActiveFilters = selectedBrand !== null;

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.listContent}
        stickyHeaderIndices={[2]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={() => void refetch()}
            tintColor={theme.primary}
          />
        }>
        <View style={styles.bannerWrap}>
          <HomePromoBanner onSelectCollection={handleOpenCollection} />
        </View>

        <View style={styles.brandSliderWrap}>
          {isBrandsLoading && brands.length === 0 ? (
            <BrandSliderSkeleton />
          ) : (
            <BrandImageSlider
              brands={brands}
              selectedBrand={selectedBrand}
              onSelectBrand={(brand) => dispatch(setSelectedBrand(brand))}
            />
          )}
        </View>

        <View style={[styles.stickyTabsWrap, { backgroundColor: theme.background }]}>
          <BrandFilterBar
            selectedSort={selectedSort}
            onSelectSort={setSelectedSort}
          />
        </View>

        {isLoading ? (
          <View style={styles.paddedRow}>
            <HomePriceListSkeleton />
          </View>
        ) : isError ? (
          <View style={styles.paddedRow}>
            <StateNoticeCard
              variant="error"
              title="Could Not Load Phone Prices"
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
              title="No Smartphones Found"
              description={
                hasActiveFilters
                  ? 'No phones matched your selected brand filter.'
                  : 'No published smartphones are listed right now.'
              }
              primaryActionLabel={hasActiveFilters ? 'Reset Filters' : 'Refresh'}
              onPrimaryAction={hasActiveFilters ? handleResetFilters : () => void refetch()}
            />
          </View>
        ) : (
          phones.map((phone) => (
            <View key={phone.id} style={[styles.paddedRow, styles.cardItem]}>
              <PhonePriceRow phone={phone} onPress={handleOpenPhone} />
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
    alignItems: 'center',
  },
  scrollView: {
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  listContent: {
    paddingTop: Spacing.one + 2,
    paddingBottom: 92,
  },
  bannerWrap: {
    paddingHorizontal: Spacing.two + 2,
    marginBottom: 8,
  },
  brandSliderWrap: {
    paddingHorizontal: Spacing.two + 2,
    marginBottom: 4,
  },
  stickyTabsWrap: {
    paddingHorizontal: Spacing.two + 2,
    paddingTop: 3,
    paddingBottom: 6,
  },
  paddedRow: {
    paddingHorizontal: Spacing.two + 2,
  },
  cardItem: {
    marginBottom: 5,
  },
});
