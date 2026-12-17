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

| Category      | Technology                                                                 |
| ------------- | -------------------------------------------------------------------------- |
| Framework     | [React 18](https://react.dev/) + [Vite](https://vite.dev/)                 |
| Language      | [TypeScript](https://www.typescriptlang.org/) (strict mode)                |
| UI            | [Material UI 5](https://mui.com/) + Emotion, CSS Modules                   |
| HTTP          | [Axios](https://axios-http.com/)                                           |
| Charts        | [Recharts](https://recharts.org/)                                          |
| Map           | [MapLibre GL](https://maplibre.org/) with [OpenFreeMap](https://openfreemap.org/) tiles and [RainViewer](https://www.rainviewer.com/api.html) radar (all free, no API key) |
| PWA           | [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) (Workbox)              |
| Animations    | [Motion](https://motion.dev/) and [lottie-react](https://github.com/Gamote/lottie-react) (loaded on demand) |
| State         | React Context API + custom hooks, persisted in `localStorage`              |
| i18n          | Typed message dictionaries (`src/i18n`): a missing Portuguese key fails the build |
| Weather data  | [WeatherAPI.com](https://www.weatherapi.com/)                              |
| Geocoding     | [Geoapify](https://www.geoapify.com/) (autocomplete and reverse geocoding) |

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

| Variable                | Description                                  |
| ----------------------- | -------------------------------------------- |
| `VITE_WEATHER_API_KEY`  | WeatherAPI.com key (current weather and forecast) |
| `VITE_GEOAPIFY_API_KEY` | Geoapify key (city autocomplete and reverse geocoding) |

> **Note:** the `.env` file is ignored by git, so your keys stay out of the repository. When deploying (e.g. Netlify), set these variables in the hosting provider's dashboard.

### Available scripts

| Command           | Description                                       |
| ----------------- | ------------------------------------------------- |
| `npm start`       | Runs the app in development mode (alias: `npm run dev`) |
| `npm run build`   | Type-checks and creates an optimized production build in `build/` |
| `npm run typecheck` | Runs the TypeScript compiler without emitting files |
| `npm run preview` | Serves the production build locally               |

## 📁 Project structure

```
src/
├── assets/lotties/     # Lottie animation files
├── components/         # UI components (header, search, forecasts, detail cards, background)
├── contexts/           # Location (synced with the URL), preferences (units, language) and favorites
├── hooks/              # Geolocation, units, online status, install prompt, debounce, lazy Lottie loading
│   └── Request/        # Custom hooks wrapping each API request
├── i18n/               # English and Portuguese messages
├── services/           # Axios instances (WeatherAPI, Geoapify) and MUI theme
├── theme/              # Weather scenes: sky gradients, particles and animations per condition
├── types/              # TypeScript types for the WeatherAPI and Geoapify responses
└── utils/              # Formatting and interpretation of weather data, last-forecast cache
```

## 🔄 How it works

1. On load, the app reads the city from the URL; without one, it asks for the device's coordinates (or falls back to the IP location).
2. The coordinates go to Geoapify's reverse geocoding to find the city name.
3. The coordinates go to WeatherAPI's `forecast.json` endpoint, which returns the current weather, the hourly and daily forecast, air quality, astronomy data and alerts.
4. The condition code and day/night flag pick a scene (`src/theme/scenes.ts`) that drives the background and the main animation.
5. When you pick another city in the search, `LocationContext` updates, the URL changes and the forecast is fetched again.
6. Each successful forecast is saved in `localStorage`; if a later request fails for lack of connection, that copy is shown with an offline notice.

## 📄 License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

## 👤 Author

**Allan** – [GitHub @allansgx](https://github.com/allansgx)
