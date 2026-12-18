import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type ThemePreference = 'system' | 'light' | 'dark';

export interface AppState {
  accessToken: string | null;
  themePreference: ThemePreference;
  isInitialized: boolean;
  searchQuery: string;
  isSearchFocused: boolean;
  selectedBrand: string | null;
}

const initialState: AppState = {
  accessToken: null,
  themePreference: 'light',
  isInitialized: false,
  searchQuery: '',
  isSearchFocused: false,
  selectedBrand: null,
};

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setAccessToken(state, action: PayloadAction<string | null>) {
      state.accessToken = action.payload;
    },
    setThemePreference(state, action: PayloadAction<ThemePreference>) {
      state.themePreference = action.payload;
    },
    setInitialized(state, action: PayloadAction<boolean>) {
      state.isInitialized = action.payload;
    },
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    setSearchFocused(state, action: PayloadAction<boolean>) {
      state.isSearchFocused = action.payload;
    },
    setSelectedBrand(state, action: PayloadAction<string | null>) {
      state.selectedBrand = action.payload;
    },
    resetSession(state) {
      state.accessToken = null;
    },
  },
});

export const {
  setAccessToken,
  setThemePreference,
  setInitialized,
  setSearchQuery,
  setSearchFocused,
  setSelectedBrand,
  resetSession,
} = appSlice.actions;

export const selectAccessToken = (state: { app: AppState }) => state.app.accessToken;
export const selectThemePreference = (state: { app: AppState }) => state.app.themePreference;
export const selectIsInitialized = (state: { app: AppState }) => state.app.isInitialized;
export const selectSearchQuery = (state: { app: AppState }) => state.app.searchQuery;
export const selectIsSearchFocused = (state: { app: AppState }) => state.app.isSearchFocused;
export const selectSelectedBrand = (state: { app: AppState }) => state.app.selectedBrand;

export default appSlice.reducer;
