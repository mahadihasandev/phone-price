import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';

import { Fonts, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type AppTextVariant = 'title' | 'mid' | 'normal' | 'small';
export type AppTextWeight = 'regular' | 'medium' | 'semibold' | 'bold';
export type AppTextAlign = 'left' | 'center' | 'right' | 'justify';

export interface AppTextProps extends Omit<TextProps, 'children'> {
  children: React.ReactNode;
  variant?: AppTextVariant;
  weight?: AppTextWeight;
  themeColor?: ThemeColor;
  color?: string;
  align?: AppTextAlign;
}

const FONT_WEIGHT_MAP: Record<AppTextWeight, TextStyle['fontWeight']> = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};

/**
 * Shared typography primitive enforcing a strict 4-tier scale:
 * `title` | `mid` | `normal` | `small`.
 */
export function AppText({
  children,
  variant = 'normal',
  weight,
  themeColor = 'text',
  color,
  align,
  style,
  ...rest
}: AppTextProps) {
  const theme = useTheme();
  const resolvedColor = color ?? theme[themeColor];

  return (
    <Text
      style={[
        styles.base,
        variantStyles[variant],
        weight ? { fontWeight: FONT_WEIGHT_MAP[weight] } : null,
        align ? { textAlign: align } : null,
        { color: resolvedColor },
        style,
      ]}
      {...rest}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    fontFamily: Fonts.sans,
  },
});

const variantStyles = StyleSheet.create({
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
  },
  mid: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
  },
  normal: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
  },
  small: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
});
