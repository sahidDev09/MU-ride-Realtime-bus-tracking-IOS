import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { BusTimelineItem } from '@/types/transit';
import { C, S } from '@/constants/design';

interface RouteTimelineProps {
  timeline: BusTimelineItem[];
  selectedStopId?: string;
}

/** Ring that breathes around the stop the bus is at now. Static under reduce motion. */
export function LivePulse({ color = C.accent, size = 14 }: { color?: string; size?: number }) {
  const reduce = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (!reduce) t.set(withRepeat(withTiming(1, { duration: 1600, easing: Easing.out(Easing.quad) }), -1));
  }, [reduce, t]);
  const ring = useAnimatedStyle(() => ({
    opacity: 0.45 * (1 - t.value),
    transform: [{ scale: 1 + t.value * 1.4 }],
  }));
  const box = { width: size, height: size, borderRadius: size / 2 };
  return (
    <View style={[box, { alignItems: 'center', justifyContent: 'center' }]}>
      <Animated.View style={[StyleSheet.absoluteFill, box, { backgroundColor: color }, ring]} />
      <View style={[box, { backgroundColor: color }]} />
    </View>
  );
}

export const RouteTimeline: React.FC<RouteTimelineProps> = ({ timeline, selectedStopId }) => {
  return (
    <View style={styles.container}>
      {timeline.map((item, index) => {
        const isFirst = index === 0;
        const isLast = index === timeline.length - 1;
        const isUserStop = item.stopId === selectedStopId;
        const done = item.status === 'completed';
        const current = item.status === 'current';
        const changed = item.scheduledTime !== item.estimatedTime;

        return (
          <View
            key={item.stopId}
            style={styles.row}
            accessible
            accessibilityLabel={`${item.stopName}, ${done ? 'passed' : current ? 'bus is here now' : 'expected'} ${item.estimatedTime}${isUserStop ? ', your stop' : ''}`}
          >
            <View style={styles.rail}>
              <View style={[styles.line, !isFirst && (done || current ? styles.lineDone : styles.lineTodo)]} />
              {current ? (
                <LivePulse />
              ) : (
                <View
                  style={[
                    styles.dot,
                    done && styles.dotDone,
                    isUserStop && styles.dotUser,
                  ]}
                />
              )}
              <View style={[styles.line, !isLast && (done ? styles.lineDone : styles.lineTodo)]} />
            </View>

            <View style={styles.info}>
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.stop, done && styles.stopDone, (isUserStop || current) && styles.stopStrong]}
                  numberOfLines={1}
                >
                  {item.stopName}
                </Text>
                {current && <Text style={styles.note}>Bus is here now</Text>}
                {isUserStop && !current && <Text style={styles.note}>Your stop</Text>}
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[styles.time, done && styles.stopDone, isUserStop && styles.stopStrong]}>
                  {item.estimatedTime}
                </Text>
                {changed && <Text style={styles.was}>was {item.scheduledTime}</Text>}
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { paddingTop: S.xs, paddingBottom: S.sm },
  row: { flexDirection: 'row', minHeight: 48 },
  rail: { width: 20, alignItems: 'center' },
  line: { width: 2, flex: 1 },
  lineDone: { backgroundColor: C.accent },
  lineTodo: { backgroundColor: C.ruleStrong },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: C.ruleStrong,
    backgroundColor: C.surface,
  },
  dotDone: { backgroundColor: C.accent, borderColor: C.accent },
  dotUser: { width: 14, height: 14, borderRadius: 7, borderWidth: 3, borderColor: C.accent },
  info: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: S.md,
    gap: S.md,
  },
  stop: { fontSize: 15, color: C.ink2 },
  stopDone: { color: C.faint },
  stopStrong: { color: C.ink, fontWeight: '600' },
  note: { fontSize: 13, color: C.accent, fontWeight: '500', marginTop: 1 },
  time: { fontSize: 15, color: C.ink2, fontVariant: ['tabular-nums'] },
  was: { fontSize: 12, color: C.faint, fontVariant: ['tabular-nums'], textDecorationLine: 'line-through' },
});
