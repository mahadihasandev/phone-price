import { useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import { AppImage, AppText } from '@/components/shared';
import { Spacing } from '@/constants/theme';
import type { PhoneImage } from '@/features/phones/types';
import { useTheme } from '@/hooks/use-theme';

export interface PhoneImageGalleryProps {
  images: readonly PhoneImage[];
  phoneName: string;
}

/**
 * Swipeable product image gallery with counter badge and interactive thumbnail strip.
 */
export function PhoneImageGallery({ images, phoneName }: PhoneImageGalleryProps) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<PhoneImage>>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const slideWidth = Math.max(280, Math.min(width, 768));

  const handleSelectImage = (index: number) => {
    setActiveIndex(index);
    listRef.current?.scrollToIndex({ index, animated: true });
  };

  const handleMomentumEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / slideWidth);
    if (index >= 0 && index < images.length) {
      setActiveIndex(index);
    }
  };

  if (images.length === 0) {
    return (
      <AppImage
        source={null}
        containerStyle={[styles.emptyGallery, { backgroundColor: theme.backgroundElement }]}
      />
    );
  }

  return (
    <View style={styles.wrapper}>
      <View style={[styles.carouselBox, { backgroundColor: theme.surface }]}>
        <FlatList
          ref={listRef}
          data={images}
          keyExtractor={(item) => String(item.id)}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          snapToInterval={slideWidth}
          decelerationRate="fast"
          getItemLayout={(_data, index) => ({
            length: slideWidth,
            offset: slideWidth * index,
            index,
          })}
          onMomentumScrollEnd={handleMomentumEnd}
          renderItem={({ item }) => (
            <View style={[styles.slideFrame, { width: slideWidth, backgroundColor: theme.surface }]}>
              <AppImage
                source={item.url}
                contentFit="contain"
                accessibilityLabel={item.altText ?? phoneName}
                containerStyle={[styles.heroImage, { backgroundColor: theme.surface }]}
              />
            </View>
          )}
        />

        <View style={styles.counterPill}>
          <AppText variant="small" weight="bold" color="#FFFFFF">
            {activeIndex + 1} / {images.length}
          </AppText>
        </View>
      </View>

      {images.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.thumbsRow}>
          {images.map((img, index) => {
            const isSelected = index === activeIndex;
            return (
              <Pressable
                key={img.id}
                accessibilityRole="button"
                accessibilityLabel={`View image ${index + 1}`}
                onPress={() => handleSelectImage(index)}
                style={[
                  styles.thumbButton,
                  {
                    backgroundColor: theme.surface,
                    borderColor: isSelected ? theme.primary : theme.border,
                    borderWidth: isSelected ? 2 : 1,
                  },
                ]}>
                <AppImage
                  source={img.url}
                  contentFit="contain"
                  containerStyle={[styles.thumbImage, { backgroundColor: theme.surface }]}
                />
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  emptyGallery: {
    height: 240,
    width: '100%',
  },
  carouselBox: {
    position: 'relative',
    height: 250,
  },
  slideFrame: {
    height: 250,
    padding: 10,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  counterPill: {
    position: 'absolute',
    right: Spacing.two + 2,
    bottom: Spacing.two + 2,
    paddingHorizontal: Spacing.two + 2,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
  },
  thumbsRow: {
    paddingHorizontal: Spacing.two + 2,
    gap: 6,
  },
  thumbButton: {
    width: 52,
    height: 52,
    borderRadius: 6,
    padding: 3,
    overflow: 'hidden',
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
});
