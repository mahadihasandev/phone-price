import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { AppIcon, AppImage, AppText } from "@/components/shared";
import { MaxContentWidth, PoppinsFonts, Spacing } from "@/constants/theme";
import { useGetPhonesQuery } from "@/features/phones/api";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useResolvedColorScheme } from "@/hooks/use-resolved-color-scheme";
import { useTheme } from "@/hooks/use-theme";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  selectIsSearchFocused,
  selectSearchQuery,
  setSearchFocused,
  setSearchQuery,
} from "@/store/slices/appSlice";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatCurrencyPrice } from "@/utils/formatPrice";

/**
 * Floating live search suggestions overlay anchored directly beneath the header search bar,
 * powered by backend search ranking without altering the underlying Home/RAM catalog lists.
 */
export function SearchSuggestionsOverlay() {
  const router = useRouter();
  const theme = useTheme();
  const scheme = useResolvedColorScheme();
  const dispatch = useAppDispatch();
  const rawQuery = useAppSelector(selectSearchQuery);
  const isSearchFocused = useAppSelector(selectIsSearchFocused);

  const trimmedRaw = rawQuery.trim();
  const debouncedQuery = useDebouncedValue(trimmedRaw, 150);
  const isVisible = isSearchFocused && trimmedRaw.length > 0;
  const activeSearchTerm = trimmedRaw.length === 1 ? trimmedRaw : debouncedQuery;

  const {
    data: searchPage,
    isLoading,
    isFetching,
    isError,
    error,
  } = useGetPhonesQuery(
    {
      search: activeSearchTerm,
      sort: "price_asc",
      perPage: 8,
    },
    {
      skip: !isVisible || activeSearchTerm.length === 0,
    },
  );

  if (!isVisible) {
    return null;
  }

  const isDark = scheme === "dark";
  const items = searchPage?.items ?? [];
  const totalCount = searchPage?.total ?? items.length;
  const showSpinner = isLoading || (isFetching && items.length === 0);
  const dropdownShadow = isDark
    ? "0px 10px 28px rgba(0, 0, 0, 0.56)"
    : "0px 8px 24px rgba(15, 23, 42, 0.16)";

  const handleDismiss = () => {
    Keyboard.dismiss();
    dispatch(setSearchFocused(false));
  };

  const handleSelectPhone = (slug: string) => {
    Keyboard.dismiss();
    dispatch(setSearchFocused(false));
    dispatch(setSearchQuery(""));
    router.push({
      pathname: "/phones/[slug]",
      params: { slug },
    });
  };

  return (
    <View style={styles.overlayRoot} pointerEvents="box-none">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dismiss search suggestions"
        onPress={handleDismiss}
        style={[
          styles.backdrop,
          {
            backgroundColor: isDark
              ? "rgba(0, 0, 0, 0.45)"
              : "rgba(15, 23, 42, 0.18)",
          },
        ]}
      />

      <View
        style={[
          styles.dropdownCard,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            boxShadow: dropdownShadow,
          },
        ]}
      >
        <View
          style={[
            styles.headerRow,
            { borderBottomColor: theme.border },
          ]}
        >
          <AppText
            variant="small"
            themeColor="textSecondary"
            numberOfLines={1}
            style={styles.headerCaption}
          >
            {showSpinner
              ? `Searching "${activeSearchTerm}"...`
              : `${totalCount} ${totalCount === 1 ? "result" : "results"} for "${activeSearchTerm}"`}
          </AppText>
          {isFetching && !showSpinner ? (
            <ActivityIndicator size="small" color={theme.primary} />
          ) : null}
        </View>

        {showSpinner ? (
          <View style={styles.stateBox}>
            <ActivityIndicator size="small" color={theme.primary} />
            <AppText variant="small" themeColor="textSecondary">
              Finding matching smartphones...
            </AppText>
          </View>
        ) : isError ? (
          <View style={styles.stateBox}>
            <AppIcon
              name={{
                ios: "exclamationmark.triangle",
                android: "warning",
                web: "warning",
              }}
              size={18}
              color={theme.textSecondary}
            />
            <AppText
              variant="small"
              themeColor="textSecondary"
              style={styles.stateText}
            >
              {getApiErrorMessage(error, "Could not fetch search suggestions.")}
            </AppText>
          </View>
        ) : items.length === 0 ? (
          <View style={styles.stateBox}>
            <AppIcon
              name={{
                ios: "magnifyingglass",
                android: "search",
                web: "search",
              }}
              size={18}
              color={theme.textSecondary}
            />
            <AppText
              variant="small"
              themeColor="textSecondary"
              style={styles.stateText}
            >
              No smartphones match &quot;{activeSearchTerm}&quot;
            </AppText>
          </View>
        ) : (
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={styles.listScroll}
          >
            {items.map((phone, index) => {
              const effectivePrice = phone.discountPrice ?? phone.price;
              const subtitleParts = [phone.brand, phone.ram, phone.storage]
                .filter((part): part is string => Boolean(part))
                .join(" • ");

              return (
                <Pressable
                  key={phone.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Open ${phone.name}`}
                  onPress={() => handleSelectPhone(phone.slug)}
                  style={({ pressed }) => [
                    styles.suggestionRow,
                    index < items.length - 1 && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: theme.border,
                    },
                    pressed && {
                      backgroundColor: isDark
                        ? "rgba(255, 255, 255, 0.06)"
                        : "rgba(15, 23, 42, 0.04)",
                    },
                  ]}
                >
                  <AppImage
                    source={phone.primaryImage?.url ?? null}
                    contentFit="contain"
                    containerStyle={[
                      styles.thumb,
                      { backgroundColor: theme.backgroundElement },
                    ]}
                    fallbackIconSize={16}
                  />

                  <View style={styles.metaCol}>
                    <AppText
                      variant="small"
                      numberOfLines={1}
                      style={styles.phoneName}
                    >
                      {phone.name}
                    </AppText>
                    <AppText
                      variant="small"
                      themeColor="textSecondary"
                      numberOfLines={1}
                      style={styles.phoneSub}
                    >
                      {subtitleParts}
                    </AppText>
                  </View>

                  <View style={styles.priceCol}>
                    <AppText
                      variant="small"
                      color={theme.primary}
                      numberOfLines={1}
                      style={styles.phonePrice}
                    >
                      {formatCurrencyPrice(effectivePrice, phone.currency)}
                    </AppText>
                    <AppIcon
                      name={{
                        ios: "chevron.right",
                        android: "chevron_right",
                        web: "chevron_right",
                      }}
                      size={14}
                      color={theme.textSecondary}
                    />
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlayRoot: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 40,
    alignItems: "center",
    paddingHorizontal: 10,
  },
  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  dropdownCard: {
    width: "100%",
    maxWidth: MaxContentWidth - 20,
    marginTop: 6,
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    maxHeight: 380,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.two + 2,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerCaption: {
    fontFamily: PoppinsFonts.medium,
    fontSize: 11.5,
    lineHeight: 16,
  },
  listScroll: {
    maxHeight: 334,
  },
  suggestionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.two + 2,
    paddingVertical: 9,
    gap: Spacing.two,
  },
  thumb: {
    width: 40,
    height: 40,
    borderRadius: 8,
    padding: 3,
  },
  metaCol: {
    flex: 1,
    gap: 1,
  },
  phoneName: {
    fontFamily: PoppinsFonts.semiBold,
    fontSize: 13,
    lineHeight: 17,
  },
  phoneSub: {
    fontFamily: PoppinsFonts.medium,
    fontSize: 11,
    lineHeight: 15,
  },
  priceCol: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  phonePrice: {
    fontFamily: PoppinsFonts.semiBold,
    fontSize: 12,
    lineHeight: 16,
  },
  stateBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.four,
  },
  stateText: {
    fontFamily: PoppinsFonts.medium,
    fontSize: 12.5,
  },
});
