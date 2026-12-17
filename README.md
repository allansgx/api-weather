<h1 align="center">🌤️ Weather App</h1>

<p align="center">
  A responsive weather dashboard built with React and TypeScript that detects your location automatically and shows current conditions, hourly and multi-day forecasts.
</p>

<p align="center">
  <a href="https://ajweatherapi.netlify.app/"><strong>🔗 Live demo</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white" alt="React 18" />
  <img src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/MUI-5-007FFF?logo=mui&logoColor=white" alt="MUI 5" />
  <img src="https://img.shields.io/badge/Axios-1.x-5A29E4?logo=axios&logoColor=white" alt="Axios" />
  <img src="https://img.shields.io/badge/Deploy-Netlify-00C7B7?logo=netlify&logoColor=white" alt="Netlify" />
  <a href="https://github.com/allansgx/api-weather/actions/workflows/ci.yml"><img src="https://github.com/allansgx/api-weather/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
</p>

<p align="center">
  <img src="docs/screenshot-desktop.png" alt="Weather App on desktop" width="78%" />
  &nbsp;
  <img src="docs/screenshot-mobile.png" alt="Weather App on mobile" width="16%" />
</p>

---

## ✨ Features

- **Sky that matches the weather** – the background, particles (rain, snow, stars, lightning) and the main animation change with the current condition and with day or night, with a smooth crossfade between scenes.
- **Automatic location** – uses the browser's Geolocation API and reverse geocoding; if permission is denied, falls back to an IP-based location.
- **Command-palette search** – open with <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> (or <kbd>/</kbd>), debounced suggestions and full keyboard navigation.
- **Shareable links** – searched cities go into the URL (`?q=…&city=…`); your own position never does.
- **Hourly chart** – temperature curve for the next 24 hours with rain chance, in the city's local time; hover or tab through the hours for details.
- **Multi-day forecast** (up to 10 days, depending on your WeatherAPI plan) – temperature range bars on a shared scale, colored from cool to warm, with the current temperature marked on today's bar.
- **Detail cards** – air quality (US EPA index and pollutants), sunrise and sunset arc, UV index, wind compass, feels like, humidity, precipitation, visibility, pressure and moon phase.
- **Rain radar** – animated map of the last two hours of precipitation, centered on the city, with play/pause and a timeline. The map code is downloaded only when it appears on screen.
- **Favorite cities** – star a city to pin it in a quick-switch bar and at the top of the search; saved in the browser and synced across tabs.
- **°C/°F and English/Portuguese** – unit and language switch in the settings menu, detected from the browser on the first visit. Conditions, dates, numbers and wind directions follow the language.
- **Installable and offline-ready (PWA)** – service worker caches the app, icons, fonts and map tiles; without a connection, the app shows the last saved forecast.
- **Severe weather alerts** from official sources, when there are any.
- **Loading and error states** – skeleton that mirrors the layout, and a retry screen with the API's message.
- **Responsive and accessible** – two-column layout on desktop, single column on mobile, semantic markup, keyboard support and `prefers-reduced-motion`.

## 🛠️ Tech stack

| Category       | Technology                                                                                                                                                                 |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework      | [React 18](https://react.dev/) + [Vite](https://vite.dev/)                                                                                                                 |
| Language       | [TypeScript](https://www.typescriptlang.org/) (strict mode)                                                                                                                |
| UI             | [Material UI 5](https://mui.com/) + Emotion, CSS Modules                                                                                                                   |
| HTTP and cache | [Axios](https://axios-http.com/) + [TanStack Query](https://tanstack.com/query) (cache, retries, request de-duplication)                                                   |
| Charts         | [Recharts](https://recharts.org/)                                                                                                                                          |
| Map            | [MapLibre GL](https://maplibre.org/) with [OpenFreeMap](https://openfreemap.org/) tiles and [RainViewer](https://www.rainviewer.com/api.html) radar (all free, no API key) |
| PWA            | [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) (Workbox)                                                                                                             |
| Animations     | [Motion](https://motion.dev/) and [lottie-react](https://github.com/Gamote/lottie-react) (loaded on demand)                                                                |
| State          | React Context API + custom hooks, persisted in `localStorage`                                                                                                              |
| i18n           | Typed message dictionaries (`src/features/preferences/i18n`): a missing Portuguese key fails the build                                                                     |
| Quality        | [Vitest](https://vitest.dev/) + Testing Library, [ESLint](https://eslint.org/) (React hooks and a11y rules), [Prettier](https://prettier.io/), GitHub Actions              |
| Weather data   | [WeatherAPI.com](https://www.weatherapi.com/)                                                                                                                              |
| Geocoding      | [Geoapify](https://www.geoapify.com/) (autocomplete and reverse geocoding)                                                                                                 |

## 🚀 Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 20.19+ or 22.12+
- npm
- Free API keys from [WeatherAPI.com](https://www.weatherapi.com/signup.aspx) and [Geoapify](https://myprojects.geoapify.com/)

### Installation

```bash
# Clone the repository
git clone https://github.com/allansgx/api-weather.git
cd api-weather

# Install dependencies
npm install

# Create your environment file and add your API keys
cp .env.example .env

# Start the development server
npm start
```

The app runs at [http://localhost:3000](http://localhost:3000).

### Environment variables

| Variable                | Description                                            |
| ----------------------- | ------------------------------------------------------ |
| `VITE_WEATHER_API_KEY`  | WeatherAPI.com key (current weather and forecast)      |
| `VITE_GEOAPIFY_API_KEY` | Geoapify key (city autocomplete and reverse geocoding) |

> **Note:** the `.env` file is ignored by git, so your keys stay out of the repository. When deploying (e.g. Netlify), set these variables in the hosting provider's dashboard.

### Available scripts

| Command             | Description                                                        |
| ------------------- | ------------------------------------------------------------------ |
| `npm start`         | Runs the app in development mode (alias: `npm run dev`)            |
| `npm run build`     | Type-checks and creates an optimized production build in `build/`  |
| `npm run typecheck` | Runs the TypeScript compiler without emitting files                |
| `npm run preview`   | Serves the production build locally                                |
| `npm test`          | Runs the test suite once (`npm run test:watch` to keep it running) |
| `npm run lint`      | Lints the code with ESLint                                         |
| `npm run format`    | Formats the code with Prettier (`format:check` only verifies)      |
| `npm run analyze`   | Builds and opens a treemap of the bundle                           |

## 📁 Project structure

```
src/
├── app/                    # App root: providers (theme, query client, preferences, favorites, location)
├── pages/Dashboard/        # The single page: composes the features below
├── features/               # Code grouped by what it does, not by file type
│   ├── forecast/           # Forecast API + query, current/hourly/daily/detail cards, scenes, formatting helpers
│   ├── location/           # City search, geolocation, geocoding API, location state synced with the URL
│   ├── favorites/          # Favorite cities (state + quick-switch bar)
│   ├── preferences/        # Units, language (i18n messages), settings menu, install prompt
│   └── radar/              # Rain radar map (MapLibre), loaded only when scrolled near
├── components/             # Shared pieces: ui/ (panel, error state, Lottie) and layout/ (header, sky background)
├── hooks/                  # Generic hooks (debounce, online status, idle, in-view)
├── lib/                    # Axios instances, MUI theme, React Query client, error messages
├── assets/lotties/         # Lottie animation files
└── test/                   # Test setup, fixtures and a render helper with all providers
```

Imports use the `@/` alias for `src/`. Each feature owns its components, API calls and helpers, so removing or changing one touches one folder.

```

## 🔄 How it works

1. On load, the app reads the city from the URL; without one, it asks for the device's coordinates (or falls back to the IP location).
2. The coordinates go to Geoapify's reverse geocoding to find the city name.
3. The coordinates go to WeatherAPI's `forecast.json` endpoint (through TanStack Query, which caches each city for a few minutes), which returns the current weather, the hourly and daily forecast, air quality, astronomy data and alerts.
4. The condition code and day/night flag pick a scene (`src/features/forecast/scenes.ts`) that drives the background and the main animation.
5. When you pick another city in the search, `LocationContext` updates, the URL changes and the forecast is fetched again.
6. Each successful forecast is saved in `localStorage`; if a later request fails for lack of connection, that copy is shown with an offline notice.

## ✅ Quality

- **Tests** – 58 tests covering formatting and unit conversion, translations (same keys and placeholders in both languages), favorites, search, the settings menu and the dashboard's loading and error states.
- **CI** – every push and pull request runs formatting, lint, type check, tests and the production build ([workflow](.github/workflows/ci.yml)).
- **Lighthouse (mobile, simulated throttling)** – Performance 80, Accessibility 100, Best Practices 100, SEO 100. Heavy parts are loaded on demand: the radar map only when scrolled near, and the animation player only when the browser is idle.
- **Bundle** – libraries are split into separate cached chunks (React, MUI, charts, motion, Lottie); `npm run analyze` shows what each one weighs.

> The project uses TypeScript 7 for type checking. `typescript-eslint` does not support it yet, so ESLint runs on the TypeScript 6 API installed side by side (the `typescript` alias in `package.json`).

## 📄 License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

## 👤 Author

**Allan** – [GitHub @allansgx](https://github.com/allansgx)
```
