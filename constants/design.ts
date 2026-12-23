// MU-ride design tokens: white pages, soft grey cards, black pills, one lime highlight.
import { Platform, TextStyle } from 'react-native';

export const C = {
  paper: '#FFFFFF', // page
  card: '#F3F3F4', // cards and filled inputs
  surface: '#FFFFFF', // chips and pins that sit on cards or the map
  sunken: '#EBEBED',
  mint: '#EFF9E6', // selected tint
  mintStrong: '#C9EDA8',
  lime: '#A3E36B', // fills only (active tab, highlights); never text on white
  ink: '#111111',
  ink2: '#2B2B2E',
  muted: '#8A8A90',
  faint: '#B4B4BA',
  rule: '#E8E8EB',
  ruleStrong: '#DCDCE0',
  accent: '#3D8F27', // readable green for text, icons, lines
  accentDeep: '#2E6E1D',
  onAccent: '#FFFFFF',
  onInk: '#FFFFFF',
  inkMuted: '#A9A9AF',
  scrim: 'rgba(17, 17, 17, 0.4)',
} as const;

export const F = {
  display: 'PlusJakartaSans_600SemiBold',
  displayMedium: 'PlusJakartaSans_500Medium',
  bold: 'PlusJakartaSans_700Bold',
} as const;

// Headings and figures in Plus Jakarta Sans; body on the system face.
export const T = {
  hero: { fontFamily: F.display, fontSize: 34, lineHeight: 40, letterSpacing: -0.8, color: C.ink },
  title: { fontFamily: F.display, fontSize: 22, lineHeight: 28, letterSpacing: -0.4, color: C.ink },
  heading: { fontFamily: F.display, fontSize: 19, lineHeight: 24, letterSpacing: -0.3, color: C.ink },
  body: { fontSize: 16, lineHeight: 22, color: C.ink },
  bodyStrong: { fontSize: 16, lineHeight: 22, fontWeight: '600', color: C.ink },
  small: { fontSize: 14, lineHeight: 19, color: C.muted },
  label: { fontSize: 13, lineHeight: 17, fontWeight: '500', color: C.muted },
  figure: {
    fontFamily: F.display,
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.6,
    color: C.ink,
  },
} satisfies Record<string, TextStyle>;

export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, gutter: 20 } as const;

export const R = { control: 999, field: 18, card: 24, sheet: 28, pill: 999 } as const;

export const shadow = {
  card: Platform.select({
    ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.06, shadowRadius: 14 },
    default: { elevation: 2 },
  }),
  lift: Platform.select({
    ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.12, shadowRadius: 24 },
    default: { elevation: 6 },
  }),
};

// Height the floating tab bar takes from the bottom of the screen, above the safe-area inset.
export const TAB_BAR_SPACE = 64 + 12;

// Bus status in sentence case. Late is grey, never red.
export const STATUS: Record<'On Time' | 'Delayed' | 'In Transit', { label: string; color: string }> = {
  'On Time': { label: 'On time', color: C.accent },
  'In Transit': { label: 'On the way', color: C.accent },
  Delayed: { label: 'Running late', color: C.muted },
};

// Motion: state changes only. Reanimated respects the system reduce-motion setting by default.
export const M = {
  micro: 140,
  short: 240,
  spring: { damping: 20, stiffness: 240, mass: 0.8 },
  press: { damping: 18, stiffness: 420, mass: 0.6 },
} as const;
