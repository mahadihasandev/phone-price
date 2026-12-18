import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { AppText } from '@/components/shared/AppText';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type AppButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type AppButtonSize = 'sm' | 'md' | 'lg';

export interface AppButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  label: string;
  variant?: AppButtonVariant;
  size?: AppButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

const SIZE_STYLES: Record<AppButtonSize, ViewStyle> = {
  sm: { paddingVertical: Spacing.one + 2, paddingHorizontal: Spacing.two + 4, minHeight: 36 },
  md: { paddingVertical: Spacing.two + 2, paddingHorizontal: Spacing.three, minHeight: 44 },
  lg: { paddingVertical: Spacing.three - 2, paddingHorizontal: Spacing.four, minHeight: 52 },
};

/**
 * Shared interactive button primitive with consistent variants, sizes, and loading/disabled states.
 */
export function AppButton({
  label,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  style,
  ...rest
}: AppButtonProps) {
  const theme = useTheme();
  const isDisabled = disabled || loading;

  const palette = getVariantPalette(variant, theme);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        SIZE_STYLES[size],
        {
          backgroundColor: palette.backgroundColor,
          borderColor: palette.borderColor,
          borderWidth: variant === 'outline' ? 1 : 0,
        },
        fullWidth && styles.fullWidth,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
      {...rest}>
      {loading ? (
        <ActivityIndicator size="small" color={palette.textColor} />
      ) : (
        <View style={styles.content}>
          {leftIcon}
          <AppText
            variant={size === 'sm' ? 'small' : 'normal'}
            weight="semibold"
            color={palette.textColor}
            numberOfLines={1}>
            {label}
          </AppText>
          {rightIcon}
        </View>
      )}
    </Pressable>
  );
}

function getVariantPalette(
  variant: AppButtonVariant,
  theme: ReturnType<typeof useTheme>
): { backgroundColor: string; borderColor: string; textColor: string } {
  switch (variant) {
    case 'primary':
      return {
        backgroundColor: theme.primary,
        borderColor: theme.primary,
        textColor: theme.primaryForeground,
      };
    case 'secondary':
      return {
        backgroundColor: theme.backgroundElement,
        borderColor: theme.backgroundElement,
        textColor: theme.text,
      };
    case 'outline':
      return {
        backgroundColor: 'transparent',
        borderColor: theme.border,
        textColor: theme.text,
      };
    case 'ghost':
      return {
        backgroundColor: 'transparent',
        borderColor: 'transparent',
        textColor: theme.primary,
      };
    case 'danger':
      return {
        backgroundColor: theme.danger,
        borderColor: theme.danger,
        textColor: theme.primaryForeground,
      };
  }
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.5,
  },
});
