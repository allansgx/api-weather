# AGENTS.md

Rules for AI agents (and humans) working in this repository. Keep this file short and current: when a rule changes, update it in the same pull request.

## Project

Weather dashboard: React 18 + TypeScript (strict) + Vite, MUI + CSS Modules, TanStack Query, MapLibre. Data from WeatherAPI.com (forecast) and Geoapify (geocoding); radar from RainViewer; map tiles from OpenFreeMap.

## Commands

| Command             | What it does                                  |
| ------------------- | --------------------------------------------- |
| `npm start`         | Dev server on port 3000                       |
| `npm run typecheck` | `tsc --noEmit` (TypeScript 7)                 |
| `npm run lint`      | ESLint (runs on the TypeScript 6 API)         |
| `npm run format`    | Prettier write (`format:check` only verifies) |
| `npm test`          | Vitest, once                                  |
| `npm run build`     | Typecheck + production build into `build/`    |

Before every commit, all of these must pass: `format:check`, `lint`, `typecheck`, `test`, `build`. CI runs the same.

## Git workflow

- **Never commit or push directly to `main`.** Work on a branch and open a pull request.
- Commit only when asked. Small, focused commits with an imperative subject ("Add favorites bar") and a body explaining the _why_ when it is not obvious.
- End commit messages with the `Co-Authored-By` line given by the tooling.
- Never force-push a shared branch. Never skip hooks.

## Secrets and costs

- `.env` holds the API keys (`VITE_WEATHER_API_KEY`, `VITE_GEOAPIFY_API_KEY`). It is git-ignored: **never commit it, print it or paste it** in code, logs, issues or PRs. Update `.env.example` (names only) when adding a variable.
- `VITE_*` values end up in the public bundle. Do not treat them as secret server-side keys.
- **No paid services.** Prefer providers that are free without an account or key (as with OpenFreeMap and RainViewer). Check the terms before adding any external service, and credit it in the footer and README.

## Structure

Code is grouped by feature, not by file type. Use the `@/` alias for `src/` (no `../../`).

```
src/
├── app/          App root and providers
├── pages/        Pages (Dashboard) that compose features
├── features/     forecast, location, favorites, preferences, radar
│   └── <name>/   components/, api/, utils, types, context or hooks of that feature
├── components/   Shared: ui/ (generic pieces) and layout/ (header, background)
├── hooks/        Generic hooks, unrelated to any feature
├── lib/          Axios instances, MUI theme, query client, error messages
└── test/         Test setup, fixtures, render helper with all providers
```

- A feature may import from `components/`, `hooks/` and `lib/`. Avoid features importing each other's internals; prefer the feature's exported component, hook or type.
- One component per folder (`index.tsx` + `styles.module.css`); the test sits next to the code (`*.test.ts(x)`).

## Code style

- Prettier decides formatting (4 spaces, no semicolons, single quotes, width 120). Do not fight it; run `npm run format`.
- TypeScript is strict with `noUncheckedIndexedAccess`. No `any`, no `@ts-ignore`; use `import type` for types.
- Comments are in Portuguese (the existing style) and explain _why_, not what. Identifiers are in English.
- Disable a lint rule only on the specific line and with a reason.
- Styling: CSS Modules and the existing CSS variables; MUI only where it gives real value (dialog, popover, toggles).

## Data and state

- Requests go through TanStack Query (`features/*/api`): plain `fetchX` functions plus a `useX` hook with a typed query key. Do not fetch in `useEffect`.
- The WeatherAPI returns metric values. Convert for display only, through `useUnits`; never store converted values.
- The WeatherAPI free plan returns fewer forecast days than requested, and may omit alerts. The UI must work with whatever comes back.
- Preferences, favorites and the last forecast live in `localStorage` (`weather:*` keys). Validate what you read: users can edit it.
- Only searched cities go into the URL (`?q=&city=`). The device position must never be put in the URL.

## i18n

- Every user-visible string goes through `t()` with a key in `features/preferences/i18n/messages.ts`, in **both** English and Portuguese, with the same `{placeholders}`. A test fails otherwise.
- Dates, numbers and units use `Intl` with the current locale (`useUnits`, helpers in `features/forecast/utils/weather.ts`). Do not hard-code formats.
- Do not write the number of forecast days in copy; it depends on the API plan.

## Accessibility and motion

- Target: Lighthouse accessibility 100. Interactive elements are keyboard-reachable and labelled; status is never conveyed by color alone.
- Respect `prefers-reduced-motion` (the app uses `MotionConfig reducedMotion="user"`).
- No `autoFocus`, positive `tabIndex` or click handlers on non-interactive elements without a documented reason and a keyboard equivalent.

## Performance

- Keep the first load light: heavy and decorative code is loaded on demand (the radar map when near the viewport, the Lottie player when idle). Do not import `maplibre-gl` or `lottie-react` from eagerly loaded code.
- Check the impact with `npm run analyze` when adding a dependency, and justify new dependencies in the PR.

## Tests

- New logic gets tests; bug fixes get a test that fails without the fix.
- Test behavior through the UI (Testing Library, `renderWithProviders`), not implementation details. Mock the network at `@/lib/api` / `@/lib/geoapi`, never call real APIs.
- `lottie-react` needs canvas and must be mocked in jsdom tests that render the background or animations.

## Tooling notes

- `typescript-eslint` does not support TypeScript 7 yet. `typescript` in `package.json` is an alias of TypeScript 6 (used by ESLint) and `typescript7` provides the `tsc` binary. Do not "fix" this by changing the alias until `typescript-eslint` supports TS 7.
- The PWA service worker also runs in dev mode; a stale worker can hide changes, so hard-reload (Ctrl+Shift+R) when something looks cached. `dev-dist/` is generated and git-ignored.
- The MapLibre worker is imported with `?worker&url` and `setWorkerUrl`, with `worker.format: 'es'` in the Vite config. Do not remove it: without it the map renders black.
