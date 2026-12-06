export type TempUnit = 'C' | 'F';
export type WindUnit = 'mph' | 'km/h' | 'knots' | 'm/s';
export type PressureUnit = 'inHg' | 'hPa' | 'mbar';
export type PrecipUnit = 'in' | 'mm';

export interface UserPreferences {
  tempUnit: TempUnit;
  windUnit: WindUnit;
  pressureUnit: PressureUnit;
  precipUnit: PrecipUnit;
}
