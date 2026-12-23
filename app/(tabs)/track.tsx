import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MOCK_BUS_ROUTES, UNIVERSITY_STOPS } from '@/constants/mockData';
import { BusLiveState, BusRoute, UserProfile } from '@/types/transit';
import { storageService } from '@/services/storageService';
import { busSimulationService } from '@/services/busSimulationService';
import { LiveTrackerMap } from '@/components/LiveTrackerMap';
import { TrackerBottomSheet } from '@/components/TrackerBottomSheet';
import { DriverDetailsModal } from '@/components/DriverDetailsModal';

export default function TrackScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ routeId?: string }>();

  const [selectedRoute, setSelectedRoute] = useState<BusRoute>(
    MOCK_BUS_ROUTES.find((r) => r.id === params.routeId) || MOCK_BUS_ROUTES[0]
  );
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [liveStates, setLiveStates] = useState<Record<string, BusLiveState>>({});
  const [isNotificationEnabled, setIsNotificationEnabled] = useState<boolean>(false);
  const [showDriverDetails, setShowDriverDetails] = useState<boolean>(false);

  useEffect(() => {
    if (params.routeId) {
      const match = MOCK_BUS_ROUTES.find((r) => r.id === params.routeId);
      if (match) setSelectedRoute(match);
    }
  }, [params.routeId]);

  useEffect(() => {
    loadProfileAndAlerts();

    const unsubscribe = busSimulationService.subscribe((states) => {
      setLiveStates(states);
    });

    return () => {
      unsubscribe();
    };
  }, [selectedRoute.id]);

  const loadProfileAndAlerts = async () => {
    const userProf = await storageService.getUserProfile();
    setProfile(userProf);

    const alertActive = await storageService.getNotificationAlert(
      selectedRoute.id,
      userProf.defaultPickupId
    );
    setIsNotificationEnabled(alertActive);
  };

  const handleToggleNotification = async () => {
    const pickupId = profile?.defaultPickupId || 'stop_city_center';
    const nextState = !isNotificationEnabled;
    setIsNotificationEnabled(nextState);
    await storageService.setNotificationAlert(selectedRoute.id, pickupId, nextState);

    Alert.alert(
      nextState ? '🔔 Arrival Alert Active' : '🔕 Alert Cancelled',
      nextState
        ? `You will receive a notification when ${selectedRoute.busNumber} enters a 500m geofence around your pickup stop.`
        : `Notifications turned off for ${selectedRoute.busNumber}.`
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

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" />

      {/* Top Header Bar */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color="#0F172A" />
          </TouchableOpacity>

          <View style={styles.headerTitleGroup}>
            <Text style={styles.headerTitle}>Live Bus Tracking</Text>
            <Text style={styles.headerSubtitle}>Real-time GPS • Uber-like Map</Text>
          </View>

          <View style={styles.liveIndicator}>
            <View style={styles.pulseDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>

        {/* Route Selector Horizontal Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.routeSelectorScroll}
        >
          {MOCK_BUS_ROUTES.map((route) => {
            const isSelected = route.id === selectedRoute.id;
            return (
              <TouchableOpacity
                key={route.id}
                style={[styles.routeSelectorChip, isSelected && styles.routeSelectorChipSelected]}
                onPress={() => setSelectedRoute(route)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="bus"
                  size={16}
                  color={isSelected ? '#FFFFFF' : '#0D9488'}
                  style={{ marginRight: 6 }}
                />
                <Text
                  style={[
                    styles.routeSelectorText,
                    isSelected && styles.routeSelectorTextSelected,
                  ]}
                >
                  {route.busNumber} ({route.routeName.split(' ')[0]})
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Interactive Map Canvas Container */}
      <View style={styles.mapWrapper}>
        <LiveTrackerMap
          route={selectedRoute}
          liveState={currentLiveState}
          selectedPickupId={currentPickupStop.id}
        />
      </View>

      {/* Bottom Sheet Tracker Overlay */}
      <TrackerBottomSheet
        route={selectedRoute}
        liveState={currentLiveState}
        selectedPickupName={currentPickupStop.shortName}
        isNotificationEnabled={isNotificationEnabled}
        onToggleNotification={handleToggleNotification}
        onOpenDriverDetails={() => setShowDriverDetails(true)}
      />

      {/* Driver & Bus Meta Modal */}
      <DriverDetailsModal
        visible={showDriverDetails}
        onClose={() => setShowDriverDetails(false)}
        route={selectedRoute}
        liveState={currentLiveState}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleGroup: {
    flex: 1,
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#64748B',
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#16A34A',
    marginRight: 6,
  },
  liveText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803D',
  },
  routeSelectorScroll: {
    gap: 8,
    paddingVertical: 2,
  },
  routeSelectorChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDFA',
    borderWidth: 1.5,
    borderColor: '#99F6E4',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  routeSelectorChipSelected: {
    backgroundColor: '#0D9488',
    borderColor: '#0D9488',
  },
  routeSelectorText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F766E',
  },
  routeSelectorTextSelected: {
    color: '#FFFFFF',
  },
  mapWrapper: {
    flex: 1,
    padding: 16,
  },
});
