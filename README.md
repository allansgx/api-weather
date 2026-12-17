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

- **Automatic location** – uses the browser's Geolocation API and reverse geocoding to find your city on first load.
- **City search with autocomplete** – look up any city with suggestions as you type.
- **Current weather** – temperature, condition, icon and today's max/min.
- **Hourly forecast** – the next hours of today and tomorrow in a scrollable list.
- **Daily forecast** – max/min temperatures and chance of rain for the upcoming days.
- **Animated visuals** – Lottie animations for a livelier interface.

## 🛠️ Tech stack

| Category      | Technology                                                                 |
| ------------- | -------------------------------------------------------------------------- |
| Framework     | [React 18](https://react.dev/) + [Vite](https://vite.dev/)                 |
| Language      | [TypeScript](https://www.typescriptlang.org/) (strict mode)                |
| UI            | [Material UI 5](https://mui.com/) + Emotion, CSS Modules                   |
| HTTP          | [Axios](https://axios-http.com/)                                           |
| Animations    | [lottie-react](https://github.com/Gamote/lottie-react)                     |
| State         | React Context API + custom hooks                                           |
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
├── components/         # UI components (cards, forecasts, location search)
├── contexts/           # LocationContext: shared selected location
├── hooks/Request/      # Custom hooks wrapping each API request
├── services/           # Axios instances (WeatherAPI, Geoapify) and MUI theme
└── types/              # TypeScript types for the WeatherAPI and Geoapify responses
```

## 🔄 How it works

1. On load, the app asks for the device's coordinates.
2. The coordinates go to Geoapify's reverse geocoding to find the city name.
3. The city goes to WeatherAPI's `forecast.json` endpoint, which returns the current weather plus the hourly and daily forecast.
4. When you pick another city in the search dialog, `LocationContext` updates and the forecast is fetched again.

## 📄 License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

## 👤 Author

**Allan** – [GitHub @allansgx](https://github.com/allansgx)
