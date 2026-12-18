import { Suspense } from 'react';

import { PhoneGridSkeleton } from '@/components/Skeletons';
import { CollectionView } from '@/features/phones/CollectionView';

export default function CollectionPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <PhoneGridSkeleton />
        </div>
      }
    >
      <CollectionView />
    </Suspense>
  );
}
