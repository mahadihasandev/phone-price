import { type ComponentRef, useEffect, useRef, useState } from 'react';
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import { AppImage } from '@/components/shared';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import type { PhoneCollectionKind } from '@/features/phones/types';
import { useTheme } from '@/hooks/use-theme';

export interface HomePromoBannerProps {
  onSelectCollection: (kind: PhoneCollectionKind) => void;
}

interface BannerImageSlide {
  kind: PhoneCollectionKind;
  label: string;
  image: number;
}

const BANNER_SLIDES: readonly BannerImageSlide[] = [
  {
    kind: 'value',
    label: 'Top Value for Money — Best Specs Per Taka',
    image: require('@/assets/images/banners/banner-value.jpg'),
  },
  {
    kind: 'budget',
    label: 'Lowest Priced Phones — Smart Affordable Picks',
    image: require('@/assets/images/banners/banner-budget.jpg'),
  },
  {
    kind: 'reasonable',
    label: 'Reasonable Price Picks — Mid-Range Sweet Spot',
    image: require('@/assets/images/banners/banner-reasonable.jpg'),
  },
];

const AUTO_SLIDE_MS = 4500;

/**
 * Pure full-width auto-sliding & swipeable image banner carousel at the top of HomeScreen.
 */
export function HomePromoBanner({ onSelectCollection }: HomePromoBannerProps) {
  const { width: windowWidth } = useWindowDimensions();
  const theme = useTheme();
  const scrollRef = useRef<ComponentRef<typeof ScrollView> | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const isDraggingRef = useRef(false);

  const slideWidth = Math.max(
    260,
    Math.min(windowWidth, MaxContentWidth) - (Spacing.two + 2) * 2
  );
  const slideHeight = Math.round(slideWidth * 0.44);

  useEffect(() => {
    const timer = setInterval(() => {
      if (isDraggingRef.current) {
        return;
      }

      setActiveIndex((prev) => {
        const next = (prev + 1) % BANNER_SLIDES.length;
        scrollRef.current?.scrollTo({ x: next * slideWidth, animated: true });
        return next;
      });
    }, AUTO_SLIDE_MS);

    return () => clearInterval(timer);
  }, [slideWidth]);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const nextIndex = Math.max(
      0,
      Math.min(BANNER_SLIDES.length - 1, Math.round(offsetX / slideWidth))
    );
    if (nextIndex !== activeIndex) {
      setActiveIndex(nextIndex);
    }
  };

  return (
    <View
      style={[
        styles.bannerFrame,
        {
          width: slideWidth,
          height: slideHeight,
          borderColor: theme.border,
          backgroundColor: theme.surface,
        },
      ]}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        onScrollBeginDrag={() => {
          isDraggingRef.current = true;
        }}
        onScrollEndDrag={() => {
          isDraggingRef.current = false;
        }}
        scrollEventThrottle={16}>
        {BANNER_SLIDES.map((slide) => (
          <Pressable
            key={slide.kind}
            accessibilityRole="button"
            accessibilityLabel={slide.label}
            onPress={() => onSelectCollection(slide.kind)}
            style={({ pressed }) => [
              { width: slideWidth, height: slideHeight },
              pressed && styles.pressed,
            ]}>
            <AppImage
              source={slide.image}
              contentFit="cover"
              containerStyle={styles.imageFill}
            />
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.dotsOverlay} pointerEvents="box-none">
        {BANNER_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <Pressable
              key={slide.kind}
              accessibilityRole="button"
              accessibilityLabel={`Show ${slide.label}`}
              hitSlop={6}
              onPress={() => {
                scrollRef.current?.scrollTo({
                  x: idx * slideWidth,
                  animated: true,
                });
                setActiveIndex(idx);
              }}
              style={[
                styles.dot,
                {
                  width: isActive ? 18 : 6,
                  backgroundColor: isActive
                    ? theme.primary
                    : 'rgba(15, 23, 42, 0.25)',
                },
              ]}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bannerFrame: {
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    position: 'relative',
  },
  imageFill: {
    width: '100%',
    height: '100%',
  },
  dotsOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 7,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  dot: {
    height: 5,
    borderRadius: 999,
  },
  pressed: {
    opacity: 0.94,
  },
});
