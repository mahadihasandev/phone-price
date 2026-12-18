import type { ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export type AppCardVariant = "elevated" | "outlined" | "filled";
export type AppCardPadding = "none" | "sm" | "md" | "lg";

interface BaseCardProps {
  children: ReactNode;
  variant?: AppCardVariant;
  padding?: AppCardPadding;
  style?: StyleProp<ViewStyle>;
}

type InteractiveCardProps = BaseCardProps &
  Omit<PressableProps, "style" | "children"> & {
    onPress: NonNullable<PressableProps["onPress"]>;
  };

type StaticCardProps = BaseCardProps & {
  onPress?: undefined;
};

export type AppCardProps = InteractiveCardProps | StaticCardProps;

const PADDING_MAP: Record<AppCardPadding, number> = {
  none: 0,
  sm: Spacing.two,
  md: Spacing.three,
  lg: Spacing.four,
};

/**
 * Shared container/surface primitive supporting static and pressable card variants.
 */
export function AppCard(props: AppCardProps) {
  const { children, variant = "outlined", padding = "md", style } = props;
  const theme = useTheme();

  const surfaceStyle: ViewStyle = {
    padding: PADDING_MAP[padding],
    backgroundColor:
      variant === "filled" ? theme.backgroundElement : theme.surface,
    borderColor: theme.border,
    borderWidth: variant === "outlined" ? 1 : 0,
  };

  const cardStyles = [
    styles.base,
    styles.subtleShadow,
    variant === "elevated" && styles.elevated,
    surfaceStyle,
    style,
  ];

  if (props.onPress) {
    const {
      onPress,
      children: _children,
      variant: _variant,
      padding: _padding,
      style: _style,
      ...pressableProps
    } = props;

    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [...cardStyles, pressed && styles.pressed]}
        {...pressableProps}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={cardStyles}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 8,
  },
  subtleShadow: {
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2.5,
  },
  elevated: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.09,
    shadowRadius: 8,
    elevation: 4,
  },
  pressed: {
    opacity: 0.85,
  },
});
