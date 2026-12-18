import { StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/shared/AppButton';
import { AppCard } from '@/components/shared/AppCard';
import { AppIcon, type AppIconName } from '@/components/shared/AppIcon';
import { AppText } from '@/components/shared/AppText';
import { PoppinsFonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type StateNoticeVariant = 'error' | 'empty';

export interface StateNoticeCardProps {
  variant: StateNoticeVariant;
  title: string;
  description: string;
  icon?: AppIconName;
  primaryActionLabel?: string;
  onPrimaryAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

const DEFAULT_ICONS: Record<StateNoticeVariant, AppIconName> = {
  error: { ios: 'wifi.exclamationmark', android: 'cloud_off', web: 'cloud_off' },
  empty: { ios: 'magnifyingglass', android: 'search_off', web: 'search_off' },
};

/**
 * Polished error and empty-state feedback card with semantic icon badge and recovery actions.
 */
export function StateNoticeCard({
  variant,
  title,
  description,
  icon,
  primaryActionLabel,
  onPrimaryAction,
  secondaryActionLabel,
  onSecondaryAction,
}: StateNoticeCardProps) {
  const theme = useTheme();
  const isError = variant === 'error';

  const badgeBg = isError ? 'rgba(229, 72, 77, 0.12)' : 'rgba(32, 138, 239, 0.12)';
  const badgeBorder = isError ? 'rgba(229, 72, 77, 0.28)' : 'rgba(32, 138, 239, 0.28)';
  const iconColor = isError ? theme.danger : theme.primary;
  const resolvedIcon = icon ?? DEFAULT_ICONS[variant];

  return (
    <AppCard variant="outlined" padding="lg" style={styles.card}>
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: badgeBg, borderColor: badgeBorder },
        ]}>
        <AppIcon name={resolvedIcon} size={26} color={iconColor} />
      </View>

      <View style={styles.textGroup}>
        <AppText variant="mid" align="center" style={styles.title}>
          {title}
        </AppText>
        <AppText variant="small" themeColor="textSecondary" align="center" style={styles.description}>
          {description}
        </AppText>
      </View>

      {primaryActionLabel || secondaryActionLabel ? (
        <View style={styles.actionsRow}>
          {secondaryActionLabel && onSecondaryAction ? (
            <AppButton
              label={secondaryActionLabel}
              variant="outline"
              size="sm"
              onPress={onSecondaryAction}
            />
          ) : null}
          {primaryActionLabel && onPrimaryAction ? (
            <AppButton
              label={primaryActionLabel}
              variant="primary"
              size="sm"
              onPress={onPrimaryAction}
            />
          ) : null}
        </View>
      ) : null}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    alignItems: 'center',
    gap: Spacing.two + 4,
    marginTop: Spacing.two,
    paddingVertical: Spacing.four,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textGroup: {
    gap: 4,
    paddingHorizontal: Spacing.two,
  },
  title: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: 'normal',
    fontSize: 16,
    lineHeight: 21,
  },
  description: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    marginTop: 2,
  },
});
