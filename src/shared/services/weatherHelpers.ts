import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SavedCity } from '../types/weather';

export interface CitySearchPreview extends SavedCity {
  countyOrState: string;
  localTimeText: string;
  tempCelsius: number;
  feelsLikeCelsius: number;
  highCelsius: number;
  lowCelsius: number;
  conditionText: string;
  iconCode: string;
  precipChancePercent: number;
  windSpeedKmh: number;
}

export const POPULAR_CITIES: SavedCity[] = [
  { id: 'calgary', name: 'Calgary', region: 'AB', coordinates: { latitude: 51.0447, longitude: -114.0719 } },
  { id: 'vancouver', name: 'Vancouver', region: 'BC', coordinates: { latitude: 49.2827, longitude: -123.1207 } },
  { id: 'toronto', name: 'Toronto', region: 'ON', coordinates: { latitude: 43.6532, longitude: -79.3832 } },
  { id: 'new-york', name: 'New York', region: 'NY', coordinates: { latitude: 40.7128, longitude: -74.006 } },
];

export const SUGGESTED_CITIES: SavedCity[] = [
  { id: 'calgary', name: 'Calgary', region: 'Canada', coordinates: { latitude: 51.0447, longitude: -114.0719 } },
  { id: 'toronto', name: 'Toronto', region: 'Canada', coordinates: { latitude: 43.6532, longitude: -79.3832 } },
  { id: 'vancouver', name: 'Vancouver', region: 'Canada', coordinates: { latitude: 49.2827, longitude: -123.1207 } },
  { id: 'montreal', name: 'Montreal', region: 'Canada', coordinates: { latitude: 45.5017, longitude: -73.5673 } },
  { id: 'lisbon', name: 'Lisbon', region: 'Portugal', coordinates: { latitude: 38.7223, longitude: -9.1393 } },
  { id: 'sydney', name: 'Sydney', region: 'Australia', coordinates: { latitude: -33.8688, longitude: 151.2093 } },
  { id: 'nairobi', name: 'Nairobi', region: 'Kenya', coordinates: { latitude: -1.2921, longitude: 36.8219 } },
  { id: 'delhi', name: 'Delhi', region: 'India', coordinates: { latitude: 28.6139, longitude: 77.2090 } },
  
];

export function mapIconCodeToVector(
  iconCode: string
): React.ComponentProps<typeof MaterialCommunityIcons>['name'] {
  if (!iconCode) {
    return 'weather-cloudy';
  }
  if (iconCode.startsWith('01')) return 'weather-sunny';
  if (iconCode.startsWith('02')) return 'weather-partly-cloudy';
  if (iconCode.startsWith('03') || iconCode.startsWith('04')) return 'weather-cloudy';
  if (iconCode.startsWith('09') || iconCode.startsWith('10')) return 'weather-rainy';
  if (iconCode.startsWith('11')) return 'weather-lightning-rainy';
  if (iconCode.startsWith('13')) return 'weather-snowy';
  if (iconCode.startsWith('50')) return 'weather-fog';
  return 'weather-partly-cloudy';
}