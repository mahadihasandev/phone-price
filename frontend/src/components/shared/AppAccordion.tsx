import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { AppIcon } from '@/components/shared/AppIcon';
import { AppText } from '@/components/shared/AppText';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface BaseAccordionProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

type ControlledAccordionProps = BaseAccordionProps & {
  isOpen: boolean;
  onToggle: () => void;
  defaultOpen?: never;
};

type UncontrolledAccordionProps = BaseAccordionProps & {
  defaultOpen?: boolean;
  isOpen?: never;
  onToggle?: never;
};

export type AppAccordionProps = ControlledAccordionProps | UncontrolledAccordionProps;

/**
 * Shared collapsible accordion primitive supporting controlled and uncontrolled usage.
 */
export function AppAccordion(props: AppAccordionProps) {
  const { title, subtitle, children, style } = props;
  const theme = useTheme();
  const [internalOpen, setInternalOpen] = useState(props.defaultOpen ?? false);

  const isControlled = props.isOpen !== undefined;
  const open = isControlled ? props.isOpen : internalOpen;

  const handlePress = () => {
    if (isControlled) {
      props.onToggle();
    } else {
      setInternalOpen((prev) => !prev);
    }
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.surface, borderColor: theme.border },
        style,
      ]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={handlePress}
        style={({ pressed }) => [styles.header, pressed && styles.pressed]}>
        <View style={styles.titleGroup}>
          <AppText variant="mid" numberOfLines={2}>
            {title}
          </AppText>
          {subtitle ? (
            <AppText variant="small" themeColor="textSecondary" numberOfLines={1}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
        <View style={[styles.chevron, { transform: [{ rotate: open ? '90deg' : '0deg' }] }]}>
          <AppIcon
            name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
            size={16}
            weight="bold"
            themeColor="textSecondary"
          />
        </View>
      </Pressable>

      {open ? (
        <Animated.View
          entering={FadeIn.duration(180)}
          exiting={FadeOut.duration(120)}
          style={[styles.body, { borderTopColor: theme.border }]}>
          {children}
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    gap: Spacing.two,
  },
  pressed: {
    opacity: 0.75,
  },
  titleGroup: {
    flex: 1,
    gap: Spacing.half,
  },
  chevron: {
    width: Spacing.four,
    height: Spacing.four,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    borderTopWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
  },
});
