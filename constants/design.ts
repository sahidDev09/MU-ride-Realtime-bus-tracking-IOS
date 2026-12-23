// MU-ride design tokens. Hallmark theme: Dose (dealt 1/3), app scope.
// Warm paper, green-black ink, one green that does every signal.
import { Platform, TextStyle } from 'react-native';

export const C = {
  paper: '#FAF7EF',
  surface: '#FFFFFF',
  sunken: '#F2EFE6',
  mint: '#E9F8EF',
  mintStrong: '#A9E8C6',
  ink: '#0C1C16',
  ink2: '#26342F',
  muted: '#54655D',
  faint: '#8A968F',
  rule: '#E3E0D5',
  ruleStrong: '#CBD6C9',
  accent: '#007948',
  accentDeep: '#005F3A',
  onAccent: '#F8FDFA',
  onInk: '#FAF7EF',
  inkMuted: '#A9B8B0',
  scrim: 'rgba(12, 28, 22, 0.45)',
  mapGround: '#EEEBE1',
  mapRoad: '#FFFFFF',
} as const;

export const F = {
  display: 'SchibstedGrotesk_700Bold',
  displayMedium: 'SchibstedGrotesk_500Medium',
} as const;

// Type scale at ~1.2. Body stays on the system face (SF Pro on iOS).
export const T = {
  hero: { fontFamily: F.display, fontSize: 32, lineHeight: 34, letterSpacing: -0.9, color: C.ink },
  title: { fontFamily: F.display, fontSize: 22, lineHeight: 26, letterSpacing: -0.5, color: C.ink },
  heading: { fontFamily: F.display, fontSize: 18, lineHeight: 22, letterSpacing: -0.3, color: C.ink },
  body: { fontSize: 16, lineHeight: 22, color: C.ink },
  bodyStrong: { fontSize: 16, lineHeight: 22, fontWeight: '600', color: C.ink },
  small: { fontSize: 14, lineHeight: 19, color: C.muted },
  label: { fontSize: 13, lineHeight: 17, fontWeight: '500', color: C.muted },
  figure: {
    fontFamily: F.display,
    fontVariant: ['tabular-nums'],
    letterSpacing: -1,
    color: C.ink,
  },
} satisfies Record<string, TextStyle>;

export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, gutter: 20 } as const;

export const R = { control: 10, card: 14, sheet: 24, pill: 999 } as const;

export const shadow = {
  card: Platform.select({
    ios: {
      shadowColor: '#0C2A1E',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.08,
      shadowRadius: 18,
    },
    default: { elevation: 2 },
  }),
  lift: Platform.select({
    ios: {
      shadowColor: '#0C2A1E',
      shadowOffset: { width: 0, height: 14 },
      shadowOpacity: 0.16,
      shadowRadius: 24,
    },
    default: { elevation: 6 },
  }),
};

// Bus status in sentence case. Late is grey, never red: green is the only signal.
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
