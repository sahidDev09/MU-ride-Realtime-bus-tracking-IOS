import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useCanGoBack, useLocalSearchParams, useRouter } from 'expo-router';
import { MOCK_BUS_ROUTES, UNIVERSITY_STOPS } from '@/constants/mockData';
import { BusLiveState, BusRoute, UserProfile } from '@/types/transit';
import { storageService } from '@/services/storageService';
import { busSimulationService } from '@/services/busSimulationService';
import { LiveTrackerMap } from '@/components/LiveTrackerMap';
import { TrackerBottomSheet } from '@/components/TrackerBottomSheet';
import { DriverDetailsModal } from '@/components/DriverDetailsModal';
import { LivePulse } from '@/components/RouteTimeline';
import { Tap } from '@/components/ui/Tap';
import { C, R, S, shadow } from '@/constants/design';

const SHEET_SPACE = 300; // room the floating panel covers, so the map fits the route above it

export default function TrackScreen() {
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ routeId?: string }>();

  const [selectedRoute, setSelectedRoute] = useState<BusRoute>(
    MOCK_BUS_ROUTES.find((r) => r.id === params.routeId) || MOCK_BUS_ROUTES[0]
  );
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [liveStates, setLiveStates] = useState<Record<string, BusLiveState>>({});
  const [isNotificationEnabled, setIsNotificationEnabled] = useState<boolean>(false);
  const [showDriverDetails, setShowDriverDetails] = useState<boolean>(false);

  // Follow a new routeId from the Buses tab (adjusting state during render, not in an effect).
  const [lastParam, setLastParam] = useState(params.routeId);
  if (params.routeId !== lastParam) {
    setLastParam(params.routeId);
    const match = MOCK_BUS_ROUTES.find((r) => r.id === params.routeId);
    if (match) setSelectedRoute(match);
  }

  useEffect(() => {
    storageService.getUserProfile().then(async (userProf) => {
      setProfile(userProf);
      setIsNotificationEnabled(
        await storageService.getNotificationAlert(selectedRoute.id, userProf.defaultPickupId)
      );
    });
    const unsubscribe = busSimulationService.subscribe((states) => setLiveStates(states));
    return () => {
      unsubscribe();
    };
  }, [selectedRoute.id]);

  const handleToggleNotification = async () => {
    const pickupId = profile?.defaultPickupId || 'stop_city_center';
    const nextState = !isNotificationEnabled;
    setIsNotificationEnabled(nextState);
    await storageService.setNotificationAlert(selectedRoute.id, pickupId, nextState);

    Alert.alert(
      nextState ? 'Arrival alert on' : 'Arrival alert off',
      nextState
        ? `We'll notify you when ${selectedRoute.busNumber} is within 500 m of your stop.`
        : `You won't be notified about ${selectedRoute.busNumber}.`
    );
  };

  const currentPickupStop =
    UNIVERSITY_STOPS.find((s) => s.id === profile?.defaultPickupId) || UNIVERSITY_STOPS[1];

  const currentLiveState = liveStates[selectedRoute.id] || {
    busId: selectedRoute.id,
    latitude: selectedRoute.pathCoordinates[1]?.latitude || 24.8965,
    longitude: selectedRoute.pathCoordinates[1]?.longitude || 91.8685,
    heading: 45,
    speedKmh: 34,
    remainingDistanceKm: 4.8,
    etaMinutesToPickup: { [currentPickupStop.id]: 7 },
    currentStopIndex: 1,
  };

  const headerSpace = insets.top + 120;
  const eta =
    currentLiveState.etaMinutesToPickup[currentPickupStop.id] ??
    currentLiveState.etaMinutesToPickup[selectedRoute.stops[1]?.id || ''] ??
    7;

  return (
    <View style={styles.screen}>
      <LiveTrackerMap
        routes={MOCK_BUS_ROUTES}
        liveStates={liveStates}
        selectedRoute={selectedRoute}
        selectedPickupId={currentPickupStop.id}
        etaMinutes={eta}
        onSelectRoute={setSelectedRoute}
        insetTop={headerSpace}
        insetBottom={SHEET_SPACE}
      />

      {/* Floating header */}
      <View style={[styles.header, { paddingTop: insets.top + S.sm }]} pointerEvents="box-none">
        <View style={styles.headerRow}>
          {canGoBack ? (
            <Tap style={styles.round} onPress={() => router.back()} accessibilityLabel="Go back">
              <Ionicons name="chevron-back" size={22} color={C.ink} />
            </Tap>
          ) : null}
          <View style={styles.live} accessible accessibilityLabel="Live location">
            <LivePulse size={8} />
            <Text style={styles.liveText}>Live</Text>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {MOCK_BUS_ROUTES.map((route) => {
            const on = route.id === selectedRoute.id;
            return (
              <Tap
                key={route.id}
                haptic
                style={[styles.chip, on && styles.chipOn]}
                onPress={() => setSelectedRoute(route)}
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${route.busNumber}, ${route.routeName}`}
              >
                <Text style={[styles.chipText, on && styles.chipTextOn]}>
                  {route.busNumber.replace('Bus #', 'Bus ')}
                </Text>
                <Text style={[styles.chipSub, on && styles.chipSubOn]} numberOfLines={1}>
                  {route.routeName.split(' ')[0]}
                </Text>
              </Tap>
            );
          })}
        </ScrollView>
      </View>

      <View style={[styles.panel, { bottom: S.md }]}>
        <TrackerBottomSheet
          route={selectedRoute}
          liveState={currentLiveState}
          selectedPickupId={currentPickupStop.id}
          selectedPickupName={currentPickupStop.shortName}
          isNotificationEnabled={isNotificationEnabled}
          onToggleNotification={handleToggleNotification}
          onOpenDriverDetails={() => setShowDriverDetails(true)}
        />
      </View>

      <DriverDetailsModal
        visible={showDriverDetails}
        onClose={() => setShowDriverDetails(false)}
        route={selectedRoute}
        liveState={currentLiveState}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.mapGround },
  header: { position: 'absolute', left: 0, right: 0, top: 0, gap: S.md },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: S.gutter,
    minHeight: 44,
  },
  round: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  live: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.surface,
    paddingHorizontal: 12,
    height: 32,
    borderRadius: R.pill,
    ...shadow.card,
  },
  liveText: { fontSize: 14, fontWeight: '600', color: C.ink },
  chips: { gap: S.sm, paddingHorizontal: S.gutter, paddingBottom: S.sm },
  chip: {
    backgroundColor: C.surface,
    borderRadius: R.control,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minWidth: 96,
    ...shadow.card,
  },
  chipOn: { backgroundColor: C.ink },
  chipText: { fontSize: 15, fontWeight: '600', color: C.ink, fontVariant: ['tabular-nums'] },
  chipTextOn: { color: C.onInk },
  chipSub: { fontSize: 13, color: C.muted },
  chipSubOn: { color: C.inkMuted },
  panel: { position: 'absolute', left: S.md, right: S.md },
});
