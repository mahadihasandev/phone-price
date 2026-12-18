import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAppSelector } from '@/store/hooks';
import { selectThemePreference } from '@/store/slices/appSlice';

/**
 * Resolves the active color scheme (`'light' | 'dark'`) from Redux theme preference
 * and falls back to the OS color scheme when set to `'system'`.
 */
export function useResolvedColorScheme(): 'light' | 'dark' {
  const systemColorScheme = useColorScheme();
  const themePreference = useAppSelector(selectThemePreference);

  if (themePreference === 'light' || themePreference === 'dark') {
    return themePreference;
  }

  return systemColorScheme === 'dark' ? 'dark' : 'light';
}
