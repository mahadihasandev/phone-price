This is a Next.js App Router web application built with TypeScript, React 19, and Tailwind CSS v4. Prioritize Server-first rendering, web performance, SEO metadata, responsive layouts, and strict type safety.

## Next.js Version & Documentation

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

Before using or changing any Next.js API (caching, `cookies`, `headers`, dynamic route `params`, image config, proxy/middleware, or metadata):

1. Check the installed `next` version (`16.4.6`) in `package.json`.
2. Read the exact guide under `node_modules/next/dist/docs/` instead of relying on older Next.js training data.

## Commands

Run commands from the `website/` directory with `npm`:

```bash
npm install <package>   # install dependencies cleanly with npm
npm run dev             # start the Next.js development server
npm run build           # create the production build
npm run start           # serve the production build
npm run lint            # run ESLint (eslint-config-next)
npx tsc --noEmit        # run TypeScript typecheck
npx next typegen        # regenerate typed route definitions
```

Run `npm run lint` and `npx tsc --noEmit` (and `npm run build` for major changes) before declaring any task done.

## Navigation & Routing

- Use the **Next.js App Router** for all routing. Route files live in `src/app/` (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`). Keep non-route code (UI components, feature modules, hooks, API clients, utils) outside `src/app/` (for example under `src/components/`, `src/features/`, `src/lib/`).
- Import `Link` from `next/link`, and client navigation hooks (`useRouter`, `usePathname`, `useSearchParams`, `useParams`) from `next/navigation`.
- Treat dynamic `params` and `searchParams` as async (`Promise<...>`) per modern Next.js conventions and inspect `node_modules/next/dist/docs/` for current route signatures.

## Architecture & Data Rules

- Default to **React Server Components**. Add `'use client'` only on leaf interactive components that need state, browser APIs, or event handlers.
- Fetch smartphone catalog data from the Laravel backend API (`/api/v1/brands`, `/api/v1/phones`, `/api/v1/phones/{slug}`, supporting `search`, `brand`, `collection`, and `sort` parameters calculated on the backend).
- Keep strict TypeScript (`zero any`, no `@ts-ignore`) and configure any external or local backend image hosts explicitly in `next.config.ts` (`images.remotePatterns`) when using `next/image`.
- Do not hand-edit generated files (`.next/`, `next-env.d.ts`) or remove the `nextjs-agent-rules` block above.
