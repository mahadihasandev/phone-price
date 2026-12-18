import { useLocalSearchParams } from 'expo-router';

import { PhoneDetailsScreen } from '@/features/phones/screens/PhoneDetailsScreen';

export default function PhoneDetailsRoute() {
  const { slug } = useLocalSearchParams<{ slug?: string | string[] }>();
  const resolvedSlug = Array.isArray(slug) ? (slug[0] ?? '') : (slug ?? '');

  return <PhoneDetailsScreen slug={resolvedSlug} />;
}
