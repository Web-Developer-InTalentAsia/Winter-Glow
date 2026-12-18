export type CardThemeId = 'arch' | 'crimson' | 'editorial' | 'midnight';

export type PhotoTone = 'natural' | 'warm' | 'noir';

export interface CardTheme {
  id: CardThemeId;
  name: string;
  subtitle: string;
  paperBg: string;
  isDark: boolean;
  headlineColor: string;
  bodyColor: string;
  accentColor: string;
  borderColor: string;
}

export interface CardState {
  themeId: CardThemeId;
  photoDataUrl: string | null;
  photoZoom: number;
  photoFit: 'contain' | 'cover';
  photoOffsetX: number;
  photoOffsetY: number;
  photoTone: PhotoTone;
  headline: string;
  message: string;
  sender: string;
}

export const CARD_THEMES: Record<CardThemeId, CardTheme> = {
  arch: {
    id: 'arch',
    name: 'Evergreen',
    subtitle: 'Forest green / Red trim',
    paperBg: '#173B2C',
    isDark: true,
    headlineColor: '#FAF5EB',
    bodyColor: '#E0E7DD',
    accentColor: '#F0B3AA',
    borderColor: '#9CAF98',
  },
  crimson: {
    id: 'crimson',
    name: 'Christmas Red',
    subtitle: 'Deep red / Cream photo mount',
    paperBg: '#791F29',
    isDark: true,
    headlineColor: '#FFF6EA',
    bodyColor: '#F0DED5',
    accentColor: '#D7E1CD',
    borderColor: '#BFC9B4',
  },
  editorial: {
    id: 'editorial',
    name: 'Christmas Classic',
    subtitle: 'Cream / Three-color rule',
    paperBg: '#FAF7F0',
    isDark: false,
    headlineColor: '#222321',
    bodyColor: '#4D534C',
    accentColor: '#962B35',
    borderColor: '#B8C3B0',
  },
  midnight: {
    id: 'midnight',
    name: 'Black Noel',
    subtitle: 'Black / Red and green trim',
    paperBg: '#191B1A',
    isDark: true,
    headlineColor: '#FAF5EB',
    bodyColor: '#DADFD7',
    accentColor: '#DAB0A5',
    borderColor: '#93A58E',
  },
};

export const THEME_LIST: CardTheme[] = [
  CARD_THEMES.arch,
  CARD_THEMES.crimson,
  CARD_THEMES.editorial,
  CARD_THEMES.midnight,
];

export const DEFAULT_CARD_STATE: CardState = {
  themeId: 'arch',
  photoDataUrl: null,
  photoZoom: 1,
  photoFit: 'contain',
  photoOffsetX: 0,
  photoOffsetY: 0,
  photoTone: 'natural',
  headline: 'Merry Christmas',
  message: 'Wishing you a season filled with warmth, peace, and joyful memories.',
  sender: 'With warm wishes',
};
