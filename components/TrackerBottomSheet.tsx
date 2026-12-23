import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated';
import { BusLiveState, BusRoute } from '@/types/transit';
import { Button } from './ui/Tap';
import { C, M, R, S, STATUS, T, shadow } from '@/constants/design';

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
    <View style={styles.sheet}>
      <View style={styles.tagRow}>
        <View style={styles.busTag}>
          <Text style={styles.busTagText}>{route.busNumber.replace('Bus #', 'Bus ')}</Text>
        </View>
        <Text style={[styles.status, { color: status.color }]}>{status.label}</Text>
      </View>
      <Text style={[T.heading, { marginTop: S.sm }]} numberOfLines={1}>
        {route.routeName}
      </Text>

      <View style={styles.etaRow} accessible accessibilityLabel={`${eta} minutes to ${selectedPickupName}`}>
        <View style={styles.etaClip}>
          <Animated.Text
            key={eta}
            entering={FadeInDown.duration(M.short)}
            exiting={FadeOutUp.duration(M.micro)}
            style={[T.figure, styles.etaNum]}
          >
            {eta}
          </Animated.Text>
        </View>
        <View style={{ paddingBottom: 8 }}>
          <Text style={styles.etaUnit}>min</Text>
          <Text style={T.small} numberOfLines={1}>
            to {selectedPickupName}
          </Text>
        </View>
      </View>

      <View style={styles.stats}>
        <Text style={styles.stat}>
          <Text style={styles.statVal}>{liveState.speedKmh}</Text> km/h
        </Text>
        <View style={styles.statRule} />
        <Text style={styles.stat}>
          <Text style={styles.statVal}>{liveState.remainingDistanceKm}</Text> km to campus
        </Text>
      </View>

      <View style={styles.actions}>
        <Button
          variant="secondary"
          icon={isNotificationEnabled ? 'notifications' : 'notifications-outline'}
          label={isNotificationEnabled ? 'Alert is on' : 'Alert me'}
          onPress={onToggleNotification}
          accessibilityState={{ selected: isNotificationEnabled }}
          style={[{ flex: 1 }, isNotificationEnabled && styles.alertOn]}
        />
        <Button variant="ink" icon="person-outline" label="Driver" onPress={onOpenDriverDetails} style={{ flex: 1 }} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: C.paper,
    borderRadius: R.sheet,
    padding: S.xl,
    borderWidth: 1,
    borderColor: C.rule,
    ...shadow.lift,
  },
  tagRow: { flexDirection: 'row', alignItems: 'center', gap: S.sm },
  busTag: { backgroundColor: C.ink, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  busTagText: { color: C.onInk, fontSize: 13, fontWeight: '600', fontVariant: ['tabular-nums'] },
  status: { fontSize: 13, fontWeight: '600' },
  etaRow: { flexDirection: 'row', alignItems: 'flex-end', gap: S.sm, marginTop: S.xs },
  etaClip: { height: 72, justifyContent: 'flex-end', overflow: 'hidden' },
  etaNum: { fontSize: 68, lineHeight: 72, letterSpacing: -2.5 },
  etaUnit: { fontFamily: T.figure.fontFamily, fontSize: 22, color: C.ink, letterSpacing: -0.4 },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.md,
    marginTop: S.md,
    paddingTop: S.md,
    borderTopWidth: 1,
    borderTopColor: C.rule,
  },
  stat: { fontSize: 14, color: C.muted },
  statVal: { color: C.ink, fontWeight: '600', fontVariant: ['tabular-nums'] },
  statRule: { width: 1, height: 14, backgroundColor: C.ruleStrong },
  actions: { flexDirection: 'row', gap: S.sm, marginTop: S.lg },
  alertOn: { backgroundColor: C.mint, borderColor: C.mintStrong },
});
