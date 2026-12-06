# SkyCast

SkyCast is a weather forecast app developed by the FourCast team for CPRG 303 – Mobile Application Development.

## Features

- Search weather by city
- Current temperature and weather conditions
- Humidity and wind speed
- Five-day weather forecast
- Authentication with guest access
- Pinned cities stored in Supabase for signed-in users
- Session-only pinned cities for guests

## Tech stack

- React Native
- Expo
- Expo Router
- TypeScript
- OpenWeather API
- Supabase

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file from the example:

```bash
cp .env.example .env
```

Ask the team for the shared OpenWeather and Supabase values and add them to your local `.env` file:

```env
EXPO_PUBLIC_OPENWEATHER_API_KEY=team_api_key
EXPO_PUBLIC_SUPABASE_URL=team_supabase_url
EXPO_PUBLIC_SUPABASE_KEY=team_supabase_publishable_key
```

Do not commit the `.env` file or a real API key.

### 3. Start the project

```bash
npm start
```

## Project structure

```text
src/
  app/                    Routes and screen composition
  features/
    city-search/          Search and city selection
    current-weather/      Current conditions, humidity, and wind
    forecast/             Five-day forecast
    profile/              Account and saved-city summary
    settings/             Measurement preferences
    weather-dashboard/    Main weather screen and UI states
  shared/
    config/               Environment configuration
    context/              Shared authentication and weather state
    theme/                Shared design tokens
    types/                Shared application models
```

Feature-specific code stays inside its feature. Code should move to `shared` only when it is used by more than one feature.

## Available scripts

```bash
npm start          # Start Expo
npm run lint       # Run ESLint
npm run typecheck  # Check TypeScript
npm run check      # Run all project checks
```
