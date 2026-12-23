import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  StatusBar,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { MOCK_BUS_ROUTES, UNIVERSITY_STOPS } from '@/constants/mockData';
import { BusRoute, UserProfile, TransitDirection } from '@/types/transit';
import { storageService } from '@/services/storageService';
import { busSimulationService } from '@/services/busSimulationService';
import { BusCard } from '@/components/BusCard';
import { PickupLocationModal } from '@/components/PickupLocationModal';

export default function ScheduleScreen() {
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [showPickupModal, setShowPickupModal] = useState<boolean>(false);
  const [directionMode, setDirectionMode] = useState<TransitDirection>('To University');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedFilter, setSelectedFilter] = useState<'All' | 'In Transit' | 'On Time'>('All');
  const [notifications, setNotifications] = useState<Record<string, boolean>>({});
  const [liveStates, setLiveStates] = useState<Record<string, any>>({});

  useEffect(() => {
    loadProfile();

    const unsubscribe = busSimulationService.subscribe((states) => {
      setLiveStates(states);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const loadProfile = async () => {
    const userProf = await storageService.getUserProfile();
    setProfile(userProf);

    if (!userProf.onboardingCompleted) {
      router.replace('/onboarding' as any);
    }
  };

  const handleSelectPickupStop = async (stop: any) => {
    if (profile) {
      const updated = await storageService.updatePickupLocation(stop.id);
      setProfile(updated);
    }
  };

  const handleToggleNotification = async (route: BusRoute) => {
    const currentPickup = profile?.defaultPickupId || 'stop_rikabibazar';
    const key = `${route.id}_${currentPickup}`;
    const nextState = !notifications[key];

    setNotifications((prev) => ({ ...prev, [key]: nextState }));
    await storageService.setNotificationAlert(route.id, currentPickup, nextState);

    Alert.alert(
      nextState ? '🔔 Arrival Alert Active' : '🔕 Alert Cancelled',
      nextState
        ? `You will receive a notification when ${route.busNumber} reaches within 500m of your stop.`
        : `Notifications turned off for ${route.busNumber}.`
    );
  };

  const handleTrackPress = (route: BusRoute) => {
    router.push({
      pathname: '/track',
      params: { routeId: route.id },
    });
  };

  const activePickupStop =
    UNIVERSITY_STOPS.find((s) => s.id === profile?.defaultPickupId) || UNIVERSITY_STOPS[0];

  const filteredRoutes = MOCK_BUS_ROUTES.filter((route) => {
    const matchesDirection = route.direction === directionMode;

    const matchesSearch =
      route.busNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      route.routeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      route.stops.some((s) => s.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesFilter = selectedFilter === 'All' || route.status === selectedFilter;

    return matchesDirection && matchesSearch && matchesFilter;
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" />

      {/* App Header Bar */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.brandingGroup}>
            <View style={styles.logoBadge}>
              <Ionicons name="bus" size={22} color="#FFFFFF" />
            </View>
            <View>
              <Text style={styles.brandTitle}>Metropolitan University</Text>
              <Text style={styles.brandSubtitle}>Bus Transit & Tracking System</Text>
            </View>
          </View>

          {/* User Profile Quick Badge */}
          <TouchableOpacity
            style={styles.profileBadgeBtn}
            onPress={() => router.push('/profile')}
            activeOpacity={0.8}
          >
            <Ionicons name="person-circle-outline" size={28} color="#0D9488" />
          </TouchableOpacity>
        </View>

        {/* Direction Mode Toggle Tabs (Going to University vs Returning Home) */}
        <View style={styles.directionTabsContainer}>
          <TouchableOpacity
            style={[
              styles.directionTab,
              directionMode === 'To University' && styles.directionTabActive,
            ]}
            onPress={() => setDirectionMode('To University')}
            activeOpacity={0.85}
          >
            <Ionicons
              name="school"
              size={18}
              color={directionMode === 'To University' ? '#FFFFFF' : '#0F766E'}
            />
            <Text
              style={[
                styles.directionTabText,
                directionMode === 'To University' && styles.directionTabTextActive,
              ]}
            >
              Going to University
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.directionTab,
              directionMode === 'Returning Home' && styles.directionTabActiveReturn,
            ]}
            onPress={() => setDirectionMode('Returning Home')}
            activeOpacity={0.85}
          >
            <Ionicons
              name="home"
              size={18}
              color={directionMode === 'Returning Home' ? '#FFFFFF' : '#6D28D9'}
            />
            <Text
              style={[
                styles.directionTabText,
                directionMode === 'Returning Home' && styles.directionTabTextActive,
              ]}
            >
              Returning Home
            </Text>
          </TouchableOpacity>
        </View>

        {/* Pickup Location Selector Switcher Bar */}
        <TouchableOpacity
          style={styles.pickupSwitcherCard}
          onPress={() => setShowPickupModal(true)}
          activeOpacity={0.85}
        >
          <View style={styles.pickupSwitcherLeft}>
            <View style={styles.pickupIconBg}>
              <Ionicons name="location" size={18} color="#0D9488" />
            </View>
            <View>
              <Text style={styles.pickupLabel}>Your Saved Pick-up Stop</Text>
              <Text style={styles.pickupValue}>{activePickupStop.name}</Text>
            </View>
          </View>
          <View style={styles.switchChip}>
            <Text style={styles.switchChipText}>Switch Stop</Text>
            <Ionicons name="swap-vertical" size={14} color="#0F766E" />
          </View>
        </TouchableOpacity>
      </View>

      {/* Search and Quick Filters */}
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={20} color="#64748B" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by bus name (e.g. Rikabibazar), number or stop..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery !== '' && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>

        {/* Status Filter Chips */}
        <View style={styles.filterRow}>
          {(['All', 'In Transit', 'On Time'] as const).map((filter) => {
            const isSelected = selectedFilter === filter;
            return (
              <TouchableOpacity
                key={filter}
                style={[styles.filterChip, isSelected && styles.filterChipSelected]}
                onPress={() => setSelectedFilter(filter)}
                activeOpacity={0.7}
              >
                <Text style={[styles.filterChipText, isSelected && styles.filterChipTextSelected]}>
                  {filter}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Bus List */}
      <FlatList
        data={filteredRoutes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const state = liveStates[item.id];
          const eta = state?.etaMinutesToPickup[activePickupStop.id] || 7;
          const notifyKey = `${item.id}_${activePickupStop.id}`;

          return (
            <BusCard
              route={item}
              selectedPickupId={activePickupStop.id}
              etaMinutes={eta}
              onTrackPress={handleTrackPress}
              onNotifyToggle={handleToggleNotification}
              isNotificationEnabled={!!notifications[notifyKey]}
            />
          );
        }}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="bus-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No Buses Active</Text>
            <Text style={styles.emptySubtitle}>
              No buses matching "{directionMode}" with your current search query.
            </Text>
          </View>
        }
      />

      {/* Pickup Location Picker Modal */}
      <PickupLocationModal
        visible={showPickupModal}
        onClose={() => setShowPickupModal(false)}
        selectedStopId={activePickupStop.id}
        onSelectStop={handleSelectPickupStop}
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
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  brandingGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#0D9488',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  brandTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  brandSubtitle: {
    fontSize: 12,
    color: '#0D9488',
    fontWeight: '600',
  },
  profileBadgeBtn: {
    padding: 4,
  },
  directionTabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    padding: 4,
    borderRadius: 14,
    marginBottom: 12,
    gap: 4,
  },
  directionTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
  },
  directionTabActive: {
    backgroundColor: '#0D9488',
  },
  directionTabActiveReturn: {
    backgroundColor: '#8B5CF6',
  },
  directionTabText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
    marginLeft: 6,
  },
  directionTabTextActive: {
    color: '#FFFFFF',
  },
  pickupSwitcherCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F0FDFA',
    borderWidth: 1.5,
    borderColor: '#CCFBF1',
    borderRadius: 14,
    padding: 12,
  },
  pickupSwitcherLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  pickupIconBg: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#99F6E4',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  pickupLabel: {
    fontSize: 11,
    color: '#0F766E',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  pickupValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 1,
  },
  switchChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#CCFBF1',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  switchChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F766E',
    marginRight: 4,
  },
  searchSection: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#E2E8F0',
  },
  filterChipSelected: {
    backgroundColor: '#0D9488',
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  filterChipTextSelected: {
    color: '#FFFFFF',
  },
  listContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#64748B',
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 4,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
});
