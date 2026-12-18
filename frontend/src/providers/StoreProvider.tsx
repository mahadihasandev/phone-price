import { useEffect, type PropsWithChildren } from 'react';
import { Provider } from 'react-redux';

import { bootstrapPhoneCatalog } from '@/features/phones/api';
import { setupStoreListeners, store } from '@/store';

bootstrapPhoneCatalog(store.dispatch);

export function StoreProvider({ children }: PropsWithChildren) {
  useEffect(() => {
    const unsubscribe = setupStoreListeners(store.dispatch);
    return unsubscribe;
  }, []);

  return <Provider store={store}>{children}</Provider>;
}
