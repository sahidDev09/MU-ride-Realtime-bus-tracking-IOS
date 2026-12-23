import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MapView, { AnimatedRegion, MapMarkerProps, Marker, MarkerAnimated, Polyline } from 'react-native-maps';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { BusLiveState, BusRoute } from '@/types/transit';
import { UNIVERSITY_STOPS } from '@/constants/mockData';
import { Tap } from './ui/Tap';
import { C, F, R, S, shadow } from '@/constants/design';

interface LiveTrackerMapProps {
  routes: BusRoute[];
  liveStates: Record<string, BusLiveState>;
  selectedRoute: BusRoute;
  selectedPickupId: string;
  etaMinutes: number;
  onSelectRoute: (route: BusRoute) => void;
  /** Space covered by the floating header and panel, so the route is framed between them. */
  insetTop?: number;
  insetBottom?: number;
}

const TICK = 2000; // busSimulationService emits every 2 s

// The library's animated marker type drops `children` and wants a plain LatLng; it accepts an AnimatedRegion.
const AnimatedMarker = MarkerAnimated as unknown as React.ComponentType<
  Omit<MapMarkerProps, 'coordinate'> & { coordinate: AnimatedRegion }
>;

export const LiveTrackerMap: React.FC<LiveTrackerMapProps> = ({
  routes,
  liveStates,
  selectedRoute,
  selectedPickupId,
  etaMinutes,
  onSelectRoute,
  insetTop = 0,
  insetBottom = 0,
}) => {
  const map = useRef<MapView>(null);
  const [ready, setReady] = useState(false);
  const pickup = UNIVERSITY_STOPS.find((s) => s.id === selectedPickupId) || UNIVERSITY_STOPS[0];
  const campus = selectedRoute.stops[selectedRoute.stops.length - 1];
  const bus = liveStates[selectedRoute.id];

  const frame = () => {
    const pts = [...selectedRoute.pathCoordinates, { latitude: pickup.latitude, longitude: pickup.longitude }];
    if (bus) pts.push({ latitude: bus.latitude, longitude: bus.longitude });
    map.current?.fitToCoordinates(pts, {
      edgePadding: { top: insetTop + 24, bottom: insetBottom + 24, left: 48, right: 48 },
      animated: true,
    });
  };

  // Reframe when the map is ready and whenever another bus or stop is chosen.
  useEffect(() => {
    if (ready) frame();
  }, [ready, selectedRoute.id, selectedPickupId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View style={StyleSheet.absoluteFill}>
      <MapView
        ref={map}
        style={StyleSheet.absoluteFill}
        mapType="mutedStandard"
        userInterfaceStyle="light"
        showsPointsOfInterests={false}
        showsBuildings={false}
        showsTraffic={false}
        showsCompass={false}
        pitchEnabled={false}
        rotateEnabled={false}
        toolbarEnabled={false}
        onMapReady={() => setReady(true)}
        initialRegion={{
          latitude: pickup.latitude,
          longitude: pickup.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
      >
        {/* Route: a white casing under a black line, like a ride app's trip line */}
        <Polyline coordinates={selectedRoute.pathCoordinates} strokeColor="#FFFFFF" strokeWidth={9} lineCap="round" lineJoin="round" />
        <Polyline coordinates={selectedRoute.pathCoordinates} strokeColor={C.ink} strokeWidth={5} lineCap="round" lineJoin="round" />

        {selectedRoute.stops.slice(0, -1).map((s) =>
          s.id === pickup.id ? null : (
            <Marker key={s.id} coordinate={s} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={false} title={s.name}>
              <View style={styles.stopDot} />
            </Marker>
          )
        )}

        {/* Destination: square pin */}
        <Marker coordinate={campus} anchor={{ x: 0.5, y: 1 }} tracksViewChanges={false}>
          <View style={styles.pinWrap}>
            <View style={styles.pill}>
              <Text style={styles.pillText}>Campus</Text>
            </View>
            <View style={styles.square}>
              <View style={styles.squareInner} />
            </View>
          </View>
        </Marker>

        {/* Pick-up: round pin with the live ETA */}
        <Marker coordinate={pickup} anchor={{ x: 0.5, y: 1 }} zIndex={5}>
          <View style={styles.pinWrap}>
            <View style={[styles.pill, styles.pillEta]}>
              <Text style={styles.pillEtaNum}>{etaMinutes}</Text>
              <Text style={styles.pillEtaUnit}>min</Text>
              <View style={styles.pillRule} />
              <Text style={styles.pillText}>{pickup.shortName}</Text>
            </View>
            <View style={styles.circle}>
              <View style={styles.circleInner} />
            </View>
          </View>
        </Marker>

        {/* Every live bus, moving in real time; tap one to follow it */}
        {routes.map((r) => {
          const st = liveStates[r.id];
          if (!st) return null;
          return (
            <Vehicle
              key={r.id}
              state={st}
              active={r.id === selectedRoute.id}
              label={r.busNumber.replace('Bus #', 'Bus ')}
              onPress={() => onSelectRoute(r)}
            />
          );
        })}
      </MapView>

      <Tap
        style={[styles.recenter, { bottom: insetBottom + S.md }]}
        onPress={frame}
        accessibilityLabel="Show the whole route"
      >
        <Ionicons name="locate" size={22} color={C.ink} />
      </Tap>
    </View>
  );
};

/** Top-down bus that glides between GPS fixes and turns the short way round. */
function Vehicle({
  state,
  active,
  label,
  onPress,
}: {
  state: BusLiveState;
  active: boolean;
  label: string;
  onPress: () => void;
}) {
  const reduce = useReducedMotion();
  const [coord] = useState(
    () => new AnimatedRegion({ latitude: state.latitude, longitude: state.longitude, latitudeDelta: 0, longitudeDelta: 0 })
  );
  const last = useRef({ lat: state.latitude, lng: state.longitude });
  const heading = useSharedValue(state.heading);

  useEffect(() => {
    // A loop restart jumps back to the first stop: place it there instead of sliding across town.
    const jump = Math.hypot(state.latitude - last.current.lat, state.longitude - last.current.lng) > 0.01;
    if (jump || reduce) {
      coord.setValue({ latitude: state.latitude, longitude: state.longitude, latitudeDelta: 0, longitudeDelta: 0 });
    } else {
      coord
        .timing({ latitude: state.latitude, longitude: state.longitude, duration: TICK - 50, useNativeDriver: false } as never)
        .start();
    }
    last.current = { lat: state.latitude, lng: state.longitude };

    const prev = heading.get();
    const delta = ((((state.heading - prev) % 360) + 540) % 360) - 180;
    heading.set(withTiming(prev + delta, { duration: reduce ? 0 : 500 }));
  }, [state.latitude, state.longitude, state.heading]); // eslint-disable-line react-hooks/exhaustive-deps

  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${heading.value}deg` }] }));

  return (
    <AnimatedMarker
      coordinate={coord}
      anchor={{ x: 0.5, y: 0.5 }}
      zIndex={active ? 10 : 4}
      onPress={onPress}
      accessibilityLabel={`${label}, ${state.speedKmh} km/h${active ? ', selected' : ''}`}
    >
      <View style={styles.vehicleBox}>
        <Animated.View style={spin}>
          <BusTop active={active} />
        </Animated.View>
        {active && (
          <View style={styles.vehicleTag}>
            <Text style={styles.vehicleTagText}>{label}</Text>
          </View>
        )}
      </View>
    </AnimatedMarker>
  );
}

/** A bus seen from above; the front points up (north) before rotation. */
function BusTop({ active }: { active: boolean }) {
  const scale = active ? 1 : 0.82;
  return (
    <View style={[styles.bus, active ? styles.busActive : styles.busIdle, { transform: [{ scale }] }]}>
      <View style={styles.windshield} />
      <View style={styles.roofHatch} />
      <View style={[styles.roofHatch, { top: 25 }]} />
      <View style={styles.rearGlass} />
    </View>
  );
}

const styles = StyleSheet.create({
  stopDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: C.surface,
    borderWidth: 3,
    borderColor: C.ink,
  },
  pinWrap: { alignItems: 'center' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.ink,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 6,
    ...shadow.card,
  },
  pillEta: { paddingLeft: 8 },
  pillEtaNum: { fontFamily: F.display, fontSize: 17, color: C.onInk, fontVariant: ['tabular-nums'] },
  pillEtaUnit: { fontSize: 12, color: C.onInk, marginLeft: -3, marginTop: 3 },
  pillRule: { width: 1, height: 16, backgroundColor: 'rgba(250,247,239,0.3)' },
  pillText: { fontSize: 13, fontWeight: '600', color: C.onInk },
  circle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: C.ink,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: C.surface,
  },
  circleInner: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.surface },
  square: {
    width: 22,
    height: 22,
    backgroundColor: C.ink,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: C.surface,
  },
  squareInner: { width: 8, height: 8, backgroundColor: C.surface },
  vehicleBox: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center' },
  bus: {
    width: 20,
    height: 46,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: C.surface,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  busActive: { backgroundColor: C.accent },
  busIdle: { backgroundColor: C.ink2 },
  windshield: {
    position: 'absolute',
    top: 3,
    left: 2,
    right: 2,
    height: 8,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    borderBottomLeftRadius: 1,
    borderBottomRightRadius: 1,
    backgroundColor: 'rgba(255,255,255,0.82)',
  },
  roofHatch: {
    position: 'absolute',
    top: 15,
    left: 5,
    right: 5,
    height: 7,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  rearGlass: {
    position: 'absolute',
    bottom: 3,
    left: 3,
    right: 3,
    height: 3,
    borderRadius: 1,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  vehicleTag: {
    position: 'absolute',
    bottom: -4,
    backgroundColor: C.surface,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 1,
    ...shadow.card,
  },
  vehicleTagText: { fontSize: 11, fontWeight: '700', color: C.ink, fontVariant: ['tabular-nums'] },
  recenter: {
    position: 'absolute',
    right: S.md,
    width: 48,
    height: 48,
    borderRadius: R.pill,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.lift,
  },
});
