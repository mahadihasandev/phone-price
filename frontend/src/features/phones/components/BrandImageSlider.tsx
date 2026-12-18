import { useCallback, useRef, useState, type ComponentRef } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";

import { AppIcon, AppImage, AppText } from "@/components/shared";
import { PoppinsFonts } from "@/constants/theme";
import type { BrandSummary } from "@/features/phones/types";
import { useResolvedColorScheme } from "@/hooks/use-resolved-color-scheme";
import { useTheme } from "@/hooks/use-theme";

export interface BrandImageSliderProps {
  brands: readonly BrandSummary[];
  selectedBrand: string | null;
  onSelectBrand: (brand: string | null) => void;
}

const TRACK_WIDTH = 44;
const THUMB_WIDTH = 16;

/**
 * Horizontal brand logo slider with a swipe cue, tappable next arrow,
 * and live sliding progress indicator so users immediately recognize it scrolls.
 */
export function BrandImageSlider({
  brands,
  selectedBrand,
  onSelectBrand,
}: BrandImageSliderProps) {
  const theme = useTheme();
  const scheme = useResolvedColorScheme();
  const isDark = scheme === "dark";
  const logoBg = isDark ? "#262A34" : "#FFFFFF";
  const scrollRef = useRef<ComponentRef<typeof ScrollView> | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const currentOffsetRef = useRef(0);

  const canScroll = contentWidth > containerWidth + 8;
  const maxScroll = Math.max(1, contentWidth - containerWidth);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const x = event.nativeEvent.contentOffset.x;
      currentOffsetRef.current = x;
      const ratio = Math.min(1, Math.max(0, x / maxScroll));
      setScrollProgress(ratio);
    },
    [maxScroll],
  );

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    setContainerWidth(event.nativeEvent.layout.width);
  }, []);

  const handleContentSizeChange = useCallback((width: number) => {
    setContentWidth(width);
  }, []);

  const handleNudgeScroll = useCallback(() => {
    if (!canScroll) {
      return;
    }
    const nextX =
      currentOffsetRef.current + 160 >= maxScroll
        ? 0
        : currentOffsetRef.current + 160;
    scrollRef.current?.scrollTo({ x: nextX, animated: true });
  }, [canScroll, maxScroll]);

  const thumbTranslateX = scrollProgress * (TRACK_WIDTH - THUMB_WIDTH);

  return (
    <View style={styles.container}>
      <View style={styles.sliderMetaRow}>
        <AppText
          variant="small"
          themeColor="textSecondary"
          style={styles.sectionHint}
        >
          BRANDS
        </AppText>

        {canScroll ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Scroll brands"
            onPress={handleNudgeScroll}
            hitSlop={6}
            style={({ pressed }) => [
              styles.swipeCue,
              pressed && styles.pressed,
            ]}
          >
            <AppText
              variant="small"
              color={theme.primary}
              style={styles.swipeCueText}
            >
              Swipe
            </AppText>
            <AppIcon
              name={{
                ios: "chevron.right.2",
                android: "chevron_right",
                web: "chevron_right",
              }}
              size={11}
              weight="bold"
              color={theme.primary}
            />
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        onLayout={handleLayout}
        onContentSizeChange={handleContentSizeChange}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="All Brands"
          onPress={() => onSelectBrand(null)}
          style={({ pressed }) => [styles.item, pressed && styles.pressed]}
        >
          <View
            style={[
              styles.avatarWrap,
              {
                backgroundColor:
                  selectedBrand === null ? theme.primary : theme.surface,
                borderColor:
                  selectedBrand === null ? theme.primary : theme.border,
                borderWidth: selectedBrand === null ? 2 : 1,
              },
            ]}
          >
            <AppIcon
              name={{
                ios: "square.grid.2x2",
                android: "category",
                web: "category",
              }}
              size={19}
              color={
                selectedBrand === null ? theme.primaryForeground : theme.primary
              }
            />
          </View>
          <AppText
            variant="small"
            color={selectedBrand === null ? theme.primary : theme.text}
            numberOfLines={1}
            style={
              selectedBrand === null
                ? styles.brandLabelActive
                : styles.brandLabel
            }
          >
            All
          </AppText>
        </Pressable>

        {brands.map((brand) => {
          const isSelected = selectedBrand === brand.name;
          const brandKey = brand.name.trim().toLowerCase();
          const useWhiteLogoTint =
            isDark && (brandKey === "samsung" || brandKey === "apple");

          return (
            <Pressable
              key={brand.name}
              accessibilityRole="button"
              accessibilityLabel={`Filter by ${brand.name}`}
              onPress={() => onSelectBrand(isSelected ? null : brand.name)}
              style={({ pressed }) => [styles.item, pressed && styles.pressed]}
            >
              <View
                style={[
                  styles.avatarWrap,
                  styles.logoSurface,
                  {
                    backgroundColor: logoBg,
                    borderColor: isSelected ? theme.primary : theme.border,
                    borderWidth: isSelected ? 2 : 1,
                  },
                ]}
              >
                {brand.logoUrl ? (
                  <AppImage
                    source={brand.logoUrl}
                    contentFit="contain"
                    tintColor={useWhiteLogoTint ? "#FFFFFF" : undefined}
                    containerStyle={[
                      styles.avatarImage,
                      { backgroundColor: logoBg },
                    ]}
                  />
                ) : (
                  <AppText variant="small" weight="bold" color={theme.primary}>
                    {brand.name.slice(0, 2).toUpperCase()}
                  </AppText>
                )}
              </View>
              <AppText
                variant="small"
                color={isSelected ? theme.primary : theme.text}
                numberOfLines={1}
                style={isSelected ? styles.brandLabelActive : styles.brandLabel}
              >
                {brand.name}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>

      {canScroll ? (
        <View style={styles.indicatorWrap}>
          <View
            style={[
              styles.indicatorTrack,
              { backgroundColor: theme.backgroundSelected },
            ]}
          >
            <View
              style={[
                styles.indicatorThumb,
                {
                  backgroundColor: theme.primary,
                  transform: [{ translateX: thumbTranslateX }],
                },
              ]}
            />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 2,
  },
  sliderMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 1,
  },
  sectionHint: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: "normal",
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 0.6,
  },
  swipeCue: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  swipeCueText: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: "normal",
    fontSize: 10.5,
    lineHeight: 13,
  },
  scrollContent: {
    gap: 4,
    paddingVertical: 3,
    paddingHorizontal: 1,
    paddingRight: 16,
  },
  item: {
    alignItems: "center",
    width: 70,
    gap: 3,
  },
  avatarWrap: {
    width: 70,
    height: 41,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  logoSurface: {
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  brandLabel: {
    fontFamily: PoppinsFonts.medium,
    fontWeight: "normal",
    fontSize: 11,
    lineHeight: 14,
  },
  brandLabelActive: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: "normal",
    fontSize: 11,
    lineHeight: 14,
  },
  indicatorWrap: {
    alignItems: "center",
    paddingTop: 1,
  },
  indicatorTrack: {
    width: TRACK_WIDTH,
    height: 3,
    borderRadius: 999,
    overflow: "hidden",
  },
  indicatorThumb: {
    width: THUMB_WIDTH,
    height: 3,
    borderRadius: 999,
  },
  pressed: {
    opacity: 0.78,
  },
});
