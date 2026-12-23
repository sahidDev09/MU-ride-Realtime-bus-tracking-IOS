import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { BusLiveState, BusRoute } from '@/types/transit';
import { BusPhoto } from './BusArt';
import { Button } from './ui/Tap';
import { C, F, M, R, S, STATUS, T, shadow } from '@/constants/design';

interface TrackerBottomSheetProps {
  route: BusRoute;
  liveState: BusLiveState;
  selectedPickupId: string;
  selectedPickupName: string;
  isNotificationEnabled: boolean;
  onToggleNotification: () => void;
  onOpenDriverDetails: () => void;
}

export const TrackerBottomSheet: React.FC<TrackerBottomSheetProps> = ({
  route,
  liveState,
  selectedPickupId,
  selectedPickupName,
  isNotificationEnabled,
  onToggleNotification,
  onOpenDriverDetails,
}) => {
  const eta =
    liveState.etaMinutesToPickup[selectedPickupId] ??
    liveState.etaMinutesToPickup[route.stops[1]?.id || ''] ??
    7;
  const status = STATUS[route.status];

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={styles.thumb}>
          <BusPhoto width={104} />
        </View>

        <View style={{ flex: 1, gap: 4 }}>
          <View style={styles.metaRow}>
            <View style={styles.tag}>
              <View style={[styles.tagDot, { backgroundColor: status.color }]} />
              <Text style={styles.tagText}>{status.label}</Text>
            </View>
            <View style={styles.etaBox} accessible accessibilityLabel={`${eta} minutes to ${selectedPickupName}`}>
              <Animated.Text
                key={eta}
                entering={FadeInDown.duration(M.short)}
                exiting={FadeOutUp.duration(M.micro)}
                style={styles.etaNum}
              >
                {eta}
              </Animated.Text>
              <Text style={styles.etaUnit}>min</Text>
            </View>
          </View>
          <Text style={T.heading} numberOfLines={1}>
            {route.routeName}
          </Text>
          <Text style={T.small} numberOfLines={1}>
            {route.busNumber.replace('Bus #', 'Bus ')} to {selectedPickupName}
          </Text>
        </View>
      </View>

      <View style={styles.chips}>
        <Chip icon="speedometer-outline" text={`${liveState.speedKmh} km/h`} />
        <Chip icon="flag-outline" text={`${liveState.remainingDistanceKm} km left`} />
        <Chip icon="people-outline" text={`${route.busDetails.capacity} seats`} />
      </View>

      <View style={styles.actions}>
        <Button
          variant="secondary"
          icon={isNotificationEnabled ? 'notifications' : 'notifications-outline'}
          label={isNotificationEnabled ? 'Alert on' : 'Alert me'}
          onPress={onToggleNotification}
          accessibilityState={{ selected: isNotificationEnabled }}
          style={[{ flex: 1 }, isNotificationEnabled && { backgroundColor: C.lime }]}
        />
        <Button icon="person-outline" label="Driver" onPress={onOpenDriverDetails} style={{ flex: 1.4 }} />
      </View>
    </View>
  );
};

function Chip({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={styles.chip}>
      <Ionicons name={icon} size={15} color={C.accent} />
      <Text style={styles.chipText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.surface,
    borderRadius: R.card,
    padding: S.md,
    gap: S.md,
    ...shadow.lift,
  },
  top: { flexDirection: 'row', gap: S.md },
  thumb: {
    width: 112,
    height: 96,
    borderRadius: 18,
    backgroundColor: C.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 26,
    paddingHorizontal: 10,
    borderRadius: R.pill,
    backgroundColor: C.card,
  },
  tagDot: { width: 6, height: 6, borderRadius: 3 },
  tagText: { fontSize: 13, fontWeight: '500', color: C.ink },
  etaBox: { flexDirection: 'row', alignItems: 'baseline', gap: 3, height: 30, overflow: 'hidden' },
  etaNum: { fontFamily: F.bold, fontSize: 24, lineHeight: 30, color: C.ink, fontVariant: ['tabular-nums'] },
  etaUnit: { fontFamily: F.display, fontSize: 15, color: C.ink },
  chips: { flexDirection: 'row', gap: S.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 32,
    paddingHorizontal: 10,
    borderRadius: R.pill,
    borderWidth: 1,
    borderColor: C.rule,
  },
  chipText: { fontSize: 13, fontWeight: '500', color: C.ink, fontVariant: ['tabular-nums'] },
  actions: { flexDirection: 'row', gap: S.sm },
});
