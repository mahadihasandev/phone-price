import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ReactNode } from 'react';
import type { ColorValue, StyleProp, ViewStyle } from 'react-native';

import type { ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type AppIconName = SymbolViewProps['name'];

export interface AppIconProps {
  name: AppIconName;
  size?: number;
  color?: ColorValue;
  themeColor?: ThemeColor;
  weight?: SymbolViewProps['weight'];
  fallback?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Centralized icon primitive built on `expo-symbols` for cross-platform iOS/Android/Web icons.
 */
export function AppIcon({
  name,
  size = 20,
  color,
  themeColor = 'text',
  weight = 'medium',
  fallback,
  style,
}: AppIconProps) {
  const theme = useTheme();
  const tintColor = color ?? theme[themeColor];

  return (
    <SymbolView
      name={name}
      size={size}
      weight={weight}
      tintColor={tintColor}
      fallback={fallback}
      style={style}
    />
  );
}
