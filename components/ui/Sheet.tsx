import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, View, Text, useWindowDimensions } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, M, R, S, T } from '@/constants/design';
import { IconButton } from './Tap';

type SheetProps = {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
};

/** Bottom sheet: springs up from the edge, leaves faster than it came. Tapping the scrim closes it. */
export function Sheet({ visible, onClose, title, subtitle, children }: SheetProps) {
  const [mounted, setMounted] = useState(visible);
  const p = useSharedValue(0);
  const reduce = useReducedMotion();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();

  // Mount as soon as it opens; unmount only after the exit animation finishes.
  if (visible && !mounted) setMounted(true);

  useEffect(() => {
    if (visible) {
      p.set(reduce ? withTiming(1, { duration: M.micro }) : withSpring(1, M.spring));
    } else {
      p.set(
        withTiming(0, { duration: 180 }, (done) => {
          if (done) scheduleOnRN(setMounted, false);
        })
      );
    }
  }, [visible, reduce, p]);

  const scrim = useAnimatedStyle(() => ({ opacity: p.value }));
  const sheet = useAnimatedStyle(() => ({
    transform: [{ translateY: reduce ? 0 : interpolate(p.value, [0, 1], [height * 0.6, 0]) }],
    opacity: reduce ? p.value : 1,
  }));

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrim]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
      </Animated.View>
      <View style={styles.anchor} pointerEvents="box-none">
        <Animated.View
          style={[styles.sheet, { paddingBottom: insets.bottom + S.lg, maxHeight: height * 0.88 }, sheet]}
          accessibilityViewIsModal
        >
          <View style={styles.grabber} />
          <View style={styles.head}>
            <View style={{ flex: 1 }}>
              <Text style={T.title} accessibilityRole="header">
                {title}
              </Text>
              {subtitle ? <Text style={[T.small, { marginTop: 2 }]}>{subtitle}</Text> : null}
            </View>
            <IconButton icon="close" label="Close" onPress={onClose} style={styles.close} />
          </View>
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { backgroundColor: C.scrim },
  anchor: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: C.paper,
    borderTopLeftRadius: R.sheet,
    borderTopRightRadius: R.sheet,
    paddingHorizontal: S.gutter,
    paddingTop: S.sm,
  },
  grabber: {
    alignSelf: 'center',
    width: 36,
    height: 5,
    borderRadius: 3,
    backgroundColor: C.ruleStrong,
    marginBottom: S.md,
  },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: S.md, marginBottom: S.lg },
  close: { width: 44, height: 44, backgroundColor: C.card },
});
