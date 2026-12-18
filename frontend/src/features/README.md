# Feature Modules (`src/features/`)

Each domain feature lives in its own folder under `src/features/<feature-name>/` and remains decoupled from `src/app/` routing files.

Recommended structure per feature:

```text
src/features/<feature-name>/
├── api.ts          # Feature endpoints injected via baseApi.injectEndpoints()
├── slice.ts        # Optional feature-local Redux client state slice
├── types.ts        # Feature domain types & DTOs
├── hooks/          # Feature-specific custom hooks
├── components/     # Feature-specific UI components
└── screens/        # Screen-level components rendered by routes in src/app/
```

## Guidelines
1. **Server state** belongs in RTK Query (`api.ts` using `baseApi.injectEndpoints`), not manual `useEffect` + `fetch` or Redux thunks.
2. **Client/UI state** belongs in Redux Toolkit slices (`slice.ts`) or local component state.
3. **Routes** in `src/app/` should stay thin — import and render screens from `src/features/` or `src/components/`.
4. Register any new RTK Query cache tag in `src/constants/api.ts` (`API_TAG_TYPES`), and register any new feature slice in `src/store/index.ts` (`rootReducer`).
