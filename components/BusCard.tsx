import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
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
import { BusPhoto } from './BusArt';
import { Button, IconButton, Tap } from './ui/Tap';
import { C, M, R, S, STATUS, T } from '@/constants/design';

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
      <View style={styles.art}>
        <BusPhoto width="100%" />
        {onNotifyToggle && (
          <IconButton
            icon={isNotificationEnabled ? 'notifications' : 'notifications-outline'}
            label={isNotificationEnabled ? 'Turn off arrival alert' : 'Alert me when this bus is near'}
            active={isNotificationEnabled}
            onPress={() => onNotifyToggle(route)}
            style={styles.bell}
          />
        )}
      </View>

      <View style={styles.titleRow}>
        <View style={{ flex: 1 }}>
          <Text style={T.title} numberOfLines={1}>
            {route.routeName}
          </Text>
          <Text style={styles.sub}>{route.busNumber.replace('Bus #', 'Bus ')}</Text>
        </View>
        <Text
          style={styles.eta}
          accessibilityLabel={`Arrives in ${etaMinutes} minutes${pickupName ? ` at ${pickupName}` : ''}`}
        >
          {etaMinutes}
          <Text style={styles.etaUnit}> min</Text>
        </Text>
      </View>

      <View style={styles.rule} />

      <View style={styles.chips}>
        <Chip icon="pulse" text={status.label} tone={status.color} />
        <Chip icon="time-outline" text={route.nextDepartureTime} />
        <Chip icon="people-outline" text={`${route.busDetails.capacity}`} />
      </View>

      {expanded && (
        <Animated.View entering={FadeIn.duration(M.short)} exiting={FadeOut.duration(M.micro)} style={styles.timeline}>
          <RouteTimeline timeline={route.timeline} selectedStopId={selectedPickupId} />
        </Animated.View>
      )}

      <View style={styles.actions}>
        <Button label="Track live" icon="navigate" onPress={() => onTrackPress(route)} style={{ flex: 1 }} />
        <Tap
          style={styles.stops}
          onPress={() => setExpanded((v) => !v)}
          accessibilityState={{ expanded }}
          accessibilityLabel={expanded ? 'Hide stops and times' : 'Show stops and times'}
        >
          <Text style={styles.stopsText}>Stops</Text>
          <Animated.View style={chevron}>
            <Ionicons name="chevron-down" size={16} color={C.ink} />
          </Animated.View>
        </Tap>
      </View>
    </Animated.View>
  );
};

function Chip({ icon, text, tone = C.accent }: { icon: keyof typeof Ionicons.glyphMap; text: string; tone?: string }) {
  return (
    <View style={styles.chip}>
      <Ionicons name={icon} size={16} color={tone} />
      <Text style={styles.chipText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.card,
    borderRadius: R.card,
    padding: S.lg,
    marginBottom: S.lg,
  },
  art: { alignItems: 'center', justifyContent: 'center', paddingTop: S.xxl, paddingBottom: S.sm },
  bell: { position: 'absolute', top: 0, right: 0, width: 44, height: 44 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-end', gap: S.md, marginTop: S.sm },
  sub: { fontSize: 15, color: C.muted, marginTop: 2, fontVariant: ['tabular-nums'] },
  eta: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 26, color: C.ink, fontVariant: ['tabular-nums'] },
  etaUnit: { fontFamily: 'PlusJakartaSans_600SemiBold', fontSize: 16, color: C.ink },
  rule: { height: 1, backgroundColor: C.ruleStrong, marginVertical: S.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: S.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 12,
    borderRadius: R.pill,
    backgroundColor: C.surface,
  },
  chipText: { fontSize: 14, fontWeight: '500', color: C.ink, fontVariant: ['tabular-nums'] },
  timeline: { backgroundColor: C.surface, borderRadius: 18, paddingHorizontal: S.md, marginTop: S.md },
  actions: { flexDirection: 'row', gap: S.sm, marginTop: S.lg },
  stops: {
    height: 56,
    paddingHorizontal: S.lg,
    borderRadius: R.pill,
    backgroundColor: C.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stopsText: { fontSize: 16, fontWeight: '600', color: C.ink },
});
