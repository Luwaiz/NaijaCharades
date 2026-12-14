import type { ColorKey } from '@/engine/types';

export const colors = {
  ink: '#0F2A22',
  inkSoft: '#17392E',
  inkLine: '#2A5445',
  cream: '#FFF5E1',
  creamDim: '#F1E3C4',
  text: '#14231D',
  textSoft: '#5B6B62',
  onInk: '#FFF5E1',
  onInkSoft: '#A9C5B6',
  marigold: '#FFB627',
  coral: '#F4503F',
  leaf: '#1E9E5C',
  purple: '#6C3BD1',
  blue: '#2668D9',
  white: '#FFFFFF',
};

/** Face, the darker lip under it, and readable text on the face. */
export const tones = {
  marigold: { face: colors.marigold, lip: '#C9860A', on: colors.text },
  coral: { face: colors.coral, lip: '#B22F22', on: colors.white },
  leaf: { face: colors.leaf, lip: '#126B3D', on: colors.white },
  purple: { face: colors.purple, lip: '#47248F', on: colors.white },
  blue: { face: colors.blue, lip: '#17458F', on: colors.white },
  cream: { face: colors.cream, lip: '#CDBB92', on: colors.text },
  ink: { face: colors.inkSoft, lip: '#08180F', on: colors.onInk },
};
export type Tone = keyof typeof tones;

const sideTone: Record<ColorKey, Tone> = {
  green: 'leaf',
  coral: 'coral',
  yellow: 'marigold',
  purple: 'purple',
  blue: 'blue',
};

/** The colours a team or player is shown in. */
export const sideColors = (key: ColorKey) => tones[sideTone[key]];

export const packTones: Tone[] = ['coral', 'purple', 'leaf', 'blue', 'marigold'];

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 36 };
export const radius = { sm: 12, md: 18, lg: 26, pill: 999 };
export const MAX_WIDTH = 560;

export const fonts = {
  display: 'BricolageGrotesque_800ExtraBold',
  heading: 'BricolageGrotesque_700Bold',
  body: 'PlusJakartaSans_500Medium',
  bold: 'PlusJakartaSans_700Bold',
};
