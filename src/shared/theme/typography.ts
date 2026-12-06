import { TextStyle, ViewStyle } from 'react-native';
import { colors } from './colors';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  gutter: 16,
  gutterMd: 20,
  gutterLg: 24,
  margin: 16,
  marginMd: 24,
  marginLg: 40,
} as const;

export const radii = {
  sm: 4,
  default: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const typography: Record<string, TextStyle> = {
  displayHero: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 48,
    lineHeight: 56,
    letterSpacing: -1.4,
    color: colors.textCloud,
  },
  headlineLg: {
    fontFamily: 'SpaceGrotesk_600SemiBold',
    fontSize: 26,
    lineHeight: 32,
    color: colors.textCloud,
  },
  headlineMd: {
    fontFamily: 'SpaceGrotesk_600SemiBold',
    fontSize: 22,
    lineHeight: 28,
    color: colors.textCloud,
  },
  headlineSm: {
    fontFamily: 'SpaceGrotesk_600SemiBold',
    fontSize: 18,
    lineHeight: 24,
    color: colors.textCloud,
  },
  bodyLg: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 16,
    lineHeight: 24,
    color: colors.textCloud,
  },
  bodyMd: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMist,
  },
  bodySm: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMist,
  },
  labelMd: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.textMist,
  },
  labelSm: {
    fontFamily: 'SpaceGrotesk_600SemiBold',
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.textMist,
  },
};

export const elevations: Record<string, ViewStyle> = {
  level1: {
    backgroundColor: colors.surfaceStorm,
    borderColor: colors.outlineGrass,
    borderWidth: 1,
    borderRadius: radii.lg,
  },
  level2: {
    backgroundColor: colors.surfaceStorm,
    borderColor: colors.accentSun,
    borderWidth: 1.5,
    borderRadius: radii.lg,
    shadowColor: colors.surfaceStorm,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 8,
  },
  level3Alert: {
    backgroundColor: colors.surfaceStorm,
    borderColor: colors.alertCrimson,
    borderWidth: 2,
    borderRadius: radii.lg,
  },
};
