import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type ThemePreference = 'system' | 'light' | 'dark';

export interface AppState {
  accessToken: string | null;
  themePreference: ThemePreference;
  searchQuery: string;
  selectedBrand: string | null;
}

const initialState: AppState = {
  accessToken: null,
  themePreference: 'light',
  searchQuery: '',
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
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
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
  setSearchQuery,
  setSelectedBrand,
  resetSession,
} = appSlice.actions;

export const selectAccessToken = (state: { app: AppState }) => state.app.accessToken;
export const selectThemePreference = (state: { app: AppState }) => state.app.themePreference;
export const selectSearchQuery = (state: { app: AppState }) => state.app.searchQuery;
export const selectSelectedBrand = (state: { app: AppState }) => state.app.selectedBrand;

export default appSlice.reducer;
