import { useEffect } from 'react';
import { StyleSheet, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useResolvedColorScheme } from '@/hooks/use-resolved-color-scheme';

export interface AppSkeletonProps {
  width?: DimensionValue;
  height: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Smooth Reanimated pulse skeleton block adapted to light and dark surfaces.
 */
export function AppSkeleton({
  width = '100%',
  height,
  borderRadius = 5,
  style,
}: AppSkeletonProps) {
  const scheme = useResolvedColorScheme();
  const isDark = scheme === 'dark';
  const opacity = useSharedValue(0.48);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(0.95, {
        duration: 850,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true
    );
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const fillColor = isDark ? '#272A34' : '#DCDCE4';

  return (
    <Animated.View
      style={[
        styles.base,
        {
          width,
          height,
          borderRadius,
          backgroundColor: fillColor,
        },
        animatedStyle,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
});
