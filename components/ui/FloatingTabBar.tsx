import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { Tabs } from 'expo-router';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { C, M, S } from '@/constants/design';

type TabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

// Only these routes get a slot; anything else (the hidden template screen) is skipped.
const TABS: Record<string, { icon: keyof typeof Ionicons.glyphMap; on: keyof typeof Ionicons.glyphMap; label: string }> = {
  index: { icon: 'home-outline', on: 'home', label: 'Buses' },
  track: { icon: 'navigate-outline', on: 'navigate', label: 'Live map' },
  profile: { icon: 'card-outline', on: 'card', label: 'Transit pass' },
};

const BAR = 64;
const DOT = 52;

/** Black pill floating above the home indicator; a lime disc slides to the active tab. */
export function FloatingTabBar({ state, navigateToTab }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const routes = state.routes.filter((r) => TABS[r.name]);
  const activeKey = state.routes[state.index]?.key;
  const activeIdx = Math.max(0, routes.findIndex((r) => r.key === activeKey));
  const [slot, setSlot] = useState(0);
  const x = useSharedValue(0);

  useEffect(() => {
    x.set(withSpring(activeIdx * slot + (slot - DOT) / 2, M.spring));
  }, [activeIdx, slot, x]);

  const disc = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View style={[styles.wrap, { bottom: insets.bottom > 0 ? insets.bottom - 6 : S.md }]} pointerEvents="box-none">
      <View
        style={styles.bar}
        accessibilityRole="tablist"
        onLayout={(e) => setSlot((e.nativeEvent.layout.width - 12) / routes.length)}
      >
        {slot > 0 && <Animated.View style={[styles.disc, disc]} />}
        {routes.map((route) => {
          const t = TABS[route.name];
          const focused = route.key === activeKey;
          return (
            <Pressable
              key={route.key}
              style={styles.item}
              accessibilityRole="tab"
              accessibilityLabel={t.label}
              accessibilityState={{ selected: focused }}
              onPress={() => {
                if (process.env.EXPO_OS === 'ios') Haptics.selectionAsync();
                if (!focused) navigateToTab(route.key);
              }}
            >
              <Ionicons name={focused ? t.on : t.icon} size={23} color={focused ? C.ink : C.inkMuted} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: S.gutter, right: S.gutter },
  bar: {
    height: BAR,
    borderRadius: BAR / 2,
    backgroundColor: C.ink,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  disc: {
    position: 'absolute',
    left: 6,
    top: (BAR - DOT) / 2,
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    backgroundColor: C.lime,
  },
  item: { flex: 1, height: BAR, alignItems: 'center', justifyContent: 'center' },
});
