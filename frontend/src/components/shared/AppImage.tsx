import { Image, type ImageProps, type ImageSource } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppIcon, type AppIconName } from '@/components/shared/AppIcon';
import { useTheme } from '@/hooks/use-theme';

export interface AppImageProps extends Omit<ImageProps, 'source' | 'style'> {
  source?: ImageSource | string | number | null;
  fallbackIcon?: AppIconName;
  fallbackIconSize?: number;
  containerStyle?: StyleProp<ViewStyle>;
  style?: ImageProps['style'];
}

/**
 * Optimized image primitive powered by `expo-image` with disk/memory caching
 * and an automatic fallback state when `source` is missing or fails to load.
 */
export function AppImage({
  source,
  fallbackIcon = { ios: 'photo', android: 'image', web: 'image' },
  fallbackIconSize = 28,
  contentFit = 'cover',
  transition = 200,
  cachePolicy = 'memory-disk',
  containerStyle,
  style,
  onError,
  ...rest
}: AppImageProps) {
  const theme = useTheme();
  const [hasError, setHasError] = useState(false);

  const normalizedSource =
    typeof source === 'string' ? (source.trim().length > 0 ? { uri: source } : null) : source;

  const showFallback = !normalizedSource || hasError;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.backgroundElement },
        containerStyle,
      ]}>
      {showFallback ? (
        <View style={styles.fallback}>
          <AppIcon
            name={fallbackIcon}
            size={fallbackIconSize}
            themeColor="textSecondary"
          />
        </View>
      ) : (
        <Image
          source={normalizedSource}
          contentFit={contentFit}
          transition={transition}
          cachePolicy={cachePolicy}
          style={[styles.image, style]}
          onError={(event) => {
            setHasError(true);
            onError?.(event);
          }}
          {...rest}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
