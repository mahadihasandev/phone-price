import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

/**
 * Empty themed screen surface for placeholder tab routes.
 */
export function EmptyScreen() {
  const theme = useTheme();

  return <View style={[styles.container, { backgroundColor: theme.background }]} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
