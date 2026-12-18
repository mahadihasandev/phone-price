'use client';

import { setupListeners } from '@reduxjs/toolkit/query';
import { useEffect, useState, type PropsWithChildren } from 'react';
import { Provider } from 'react-redux';

import { makeStore, type AppStore } from '@/redux/store';

/**
 * Client Redux & RTK Query provider for Next.js App Router.
 */
export function StoreProvider({ children }: PropsWithChildren) {
  const [store] = useState<AppStore>(() => makeStore());

  useEffect(() => {
    const unsubscribe = setupListeners(store.dispatch);
    return unsubscribe;
  }, [store]);

  return <Provider store={store}>{children}</Provider>;
}
