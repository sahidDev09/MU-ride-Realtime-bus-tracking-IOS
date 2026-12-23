import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useDerivedValue,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { BusRoute } from '@/types/transit';
import { RouteTimeline } from './RouteTimeline';
import { Button, IconButton } from './ui/Tap';
import { C, M, R, S, STATUS, T, shadow } from '@/constants/design';

interface BusCardProps {
  route: BusRoute;
  selectedPickupId: string;
  etaMinutes?: number;
  onTrackPress: (route: BusRoute) => void;
  onNotifyToggle?: (route: BusRoute) => void;
  isNotificationEnabled?: boolean;
}

export const BusCard: React.FC<BusCardProps> = ({
  route,
  selectedPickupId,
  etaMinutes = 7,
  onTrackPress,
  onNotifyToggle,
  isNotificationEnabled = false,
}) => {
  const [expanded, setExpanded] = useState(false);
  const rotation = useDerivedValue(() => withTiming(expanded ? 180 : 0, { duration: M.short }));
  const chevron = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.value}deg` }] }));
  const status = STATUS[route.status];
  const pickupName = route.timeline.find((t) => t.stopId === selectedPickupId)?.stopName;

  return (
    <Animated.View layout={LinearTransition.duration(M.short)} style={styles.card}>
      <View style={styles.top}>
        <View style={{ flex: 1, gap: 6 }}>
          <View style={styles.tagRow}>
            <View style={styles.busTag}>
              <Text style={styles.busTagText}>{route.busNumber.replace('Bus #', 'Bus ')}</Text>
            </View>
            <Text style={[styles.status, { color: status.color }]}>{status.label}</Text>
          </View>
          <Text style={T.heading} numberOfLines={2}>
            {route.routeName}
          </Text>
          <Text style={T.small}>Leaves {route.nextDepartureTime}</Text>
        </View>

        <View
          style={styles.eta}
          accessible
          accessibilityLabel={`Arrives in ${etaMinutes} minutes${pickupName ? ` at ${pickupName}` : ''}`}
        >
          <Text style={[T.figure, styles.etaNum]}>{etaMinutes}</Text>
          <Text style={styles.etaUnit}>min away</Text>
        </View>
      </View>

      <Pressable
        style={styles.toggle}
        onPress={() => setExpanded((v) => !v)}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={expanded ? 'Hide stops and times' : 'Show stops and times'}
      >
        <Text style={styles.toggleText}>Stops and times</Text>
        <Animated.View style={chevron}>
          <Ionicons name="chevron-down" size={18} color={C.muted} />
        </Animated.View>
      </Pressable>

      {expanded && (
        <Animated.View entering={FadeIn.duration(M.short)} exiting={FadeOut.duration(M.micro)}>
          <RouteTimeline timeline={route.timeline} selectedStopId={selectedPickupId} />
        </Animated.View>
      )}

      <View style={styles.actions}>
        <Button label="Track live" icon="navigate" onPress={() => onTrackPress(route)} style={{ flex: 1 }} />
        {onNotifyToggle && (
          <IconButton
            icon={isNotificationEnabled ? 'notifications' : 'notifications-outline'}
            label={isNotificationEnabled ? 'Turn off arrival alert' : 'Alert me when this bus is near'}
            active={isNotificationEnabled}
            onPress={() => onNotifyToggle(route)}
          />
        )}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.surface,
    borderRadius: R.card,
    padding: S.lg,
    marginBottom: S.md,
    borderWidth: 1,
    borderColor: C.rule,
    ...shadow.card,
  },
  top: { flexDirection: 'row', gap: S.md },
  tagRow: { flexDirection: 'row', alignItems: 'center', gap: S.sm },
  busTag: {
    backgroundColor: C.ink,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  busTagText: { color: C.onInk, fontSize: 13, fontWeight: '600', fontVariant: ['tabular-nums'] },
  status: { fontSize: 13, fontWeight: '600' },
  eta: { alignItems: 'flex-end', justifyContent: 'flex-start', minWidth: 64 },
  etaNum: { fontSize: 44, lineHeight: 46 },
  etaUnit: { ...T.label, marginTop: -2 },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    marginTop: S.md,
    borderTopWidth: 1,
    borderTopColor: C.rule,
  },
  toggleText: { fontSize: 15, fontWeight: '500', color: C.ink2 },
  actions: { flexDirection: 'row', gap: S.sm, marginTop: S.sm },
});
