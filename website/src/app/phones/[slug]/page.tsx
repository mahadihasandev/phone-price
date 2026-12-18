import { Suspense } from 'react';

import { DetailsSkeleton } from '@/components/Skeletons';
import { PhoneDetailsView } from '@/features/phones/PhoneDetailsView';

export default function PhoneDetailPage() {
  return (
    <Suspense fallback={<DetailsSkeleton />}>
      <PhoneDetailsView />
    </Suspense>
  );
}
