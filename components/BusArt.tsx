import React from 'react';
import Svg, { Rect } from 'react-native-svg';
import { Image } from 'expo-image';
import { C } from '@/constants/design';

const BUS_PHOTO = require('@/assets/images/bus-side.png');

/** Side photo of the bus on a transparent background (2172 x 724). */
export function BusPhoto({ width }: { width: number | `${number}%` }) {
  return (
    <Image
      source={BUS_PHOTO}
      style={{ width, aspectRatio: 2172 / 724 }}
      contentFit="contain"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}

/** The same bus seen from above for the map; the front points north before rotation. */
export function DoubleDeckerTop({ active }: { active: boolean }) {
  const body = active ? C.ink : '#FFFFFF';
  const detail = active ? 'rgba(255,255,255,0.16)' : '#E6E6EA';
  return (
    <Svg width={26} height={62} viewBox="0 0 26 62">
      <Rect x="1" y="1" width="24" height="60" rx="6" fill={body} stroke={active ? C.ink : '#C9C9CF'} strokeWidth={1.2} />
      {/* windscreen edge */}
      <Rect x="3" y="2.5" width="20" height="5" rx="2.5" fill={active ? '#4A525E' : '#2B2B2E'} />
      {/* roof hatches and AC unit */}
      <Rect x="7" y="14" width="12" height="8" rx="2" fill={active ? C.lime : detail} />
      <Rect x="6" y="28" width="14" height="12" rx="3" fill={detail} />
      <Rect x="7" y="46" width="12" height="8" rx="2" fill={detail} />
      {/* rear */}
      <Rect x="4" y="57" width="18" height="2" rx="1" fill={active ? '#4A525E' : '#C9C9CF'} />
    </Svg>
  );
}
