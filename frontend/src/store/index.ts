import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { AppState as RNAppState, Platform } from 'react-native';

import { baseApi } from '@/services/api/baseApi';
import appReducer from '@/store/slices/appSlice';

export const rootReducer = combineReducers({
  app: appReducer,
  [baseApi.reducerPath]: baseApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: true,
      }).concat(baseApi.middleware),
    devTools: __DEV__,
  });
}

export const store = makeStore();

export type AppStore = typeof store;
export type AppDispatch = AppStore['dispatch'];

/**
 * Connects RTK Query focus/reconnect listeners to either browser events (Web)
 * or React Native AppState lifecycle events (iOS/Android).
 */
export function setupStoreListeners(dispatch: AppDispatch): () => void {
  if (Platform.OS === 'web') {
    return setupListeners(dispatch);
  }

  return setupListeners(dispatch, (listenerDispatch, { onFocus, onFocusLost }) => {
    let currentState = RNAppState.currentState;
    const subscription = RNAppState.addEventListener('change', (nextState) => {
      if (currentState !== 'active' && nextState === 'active') {
        listenerDispatch(onFocus());
      } else if (currentState === 'active' && nextState !== 'active') {
        listenerDispatch(onFocusLost());
      }
      currentState = nextState;
    });

    return () => {
      subscription.remove();
    };
  });
}
