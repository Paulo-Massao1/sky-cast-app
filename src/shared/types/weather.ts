export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type WeatherCondition = {
  description: string;
  iconCode: string;
};

export type CurrentWeather = {
  cityName: string;
  condition: WeatherCondition;
  humidityPercent: number;
  temperatureCelsius: number;
  windSpeedMetresPerSecond: number;
  feelsLikeCelsius?: number;
  pressureHpa?: number;
  precipMm?: number;
};

export type DailyForecast = {
  date: string;
  condition: WeatherCondition;
  highCelsius: number;
  lowCelsius: number;
  precipChancePercent?: number;
};

export type HourlyForecast = {
  time: string;
  condition: WeatherCondition;
  temperatureCelsius: number;
  precipChancePercent: number;
  isNow?: boolean;
};

export type SavedCity = {
  id: string;
  name: string;
  region: string;
  coordinates: Coordinates;
};

export type WeatherReport = {
  city: SavedCity;
  updatedAt: string;
  current: CurrentWeather;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
};
