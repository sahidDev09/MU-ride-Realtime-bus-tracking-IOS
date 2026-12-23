import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, Alert } from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { MOCK_BUS_ROUTES, UNIVERSITY_STOPS } from '@/constants/mockData';
import { BusRoute, UserProfile, TransitDirection, BusLiveState } from '@/types/transit';
import { storageService } from '@/services/storageService';
import { busSimulationService } from '@/services/busSimulationService';
import { BusCard } from '@/components/BusCard';
import { PickupLocationModal } from '@/components/PickupLocationModal';
import { Tap } from '@/components/ui/Tap';
import { C, M, R, S, T, TAB_BAR_SPACE } from '@/constants/design';

const FILTERS = ['All', 'In Transit', 'On Time'] as const;
const FILTER_LABEL: Record<(typeof FILTERS)[number], string> = {
  All: 'All buses',
  'In Transit': 'On the way',
  'On Time': 'On time',
};
const DIRECTIONS: { value: TransitDirection; label: string }[] = [
  { value: 'To University', label: 'To campus' },
  { value: 'Returning Home', label: 'Going home' },
];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export default function ScheduleScreen() {
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [showPickupModal, setShowPickupModal] = useState<boolean>(false);
  const [directionMode, setDirectionMode] = useState<TransitDirection>('To University');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedFilter, setSelectedFilter] = useState<(typeof FILTERS)[number]>('All');
  const [notifications, setNotifications] = useState<Record<string, boolean>>({});
  const [liveStates, setLiveStates] = useState<Record<string, BusLiveState>>({});

  useEffect(() => {
    storageService.getUserProfile().then((userProf) => {
      setProfile(userProf);
      if (!userProf.onboardingCompleted) router.replace('/onboarding' as any);
    });
    const unsubscribe = busSimulationService.subscribe((states) => setLiveStates(states));
    return () => {
      unsubscribe();
    };
  }, [router]);

  const handleSelectPickupStop = async (stop: { id: string }) => {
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
      nextState ? 'Arrival alert on' : 'Arrival alert off',
      nextState
        ? `We'll notify you when ${route.busNumber} is within 500 m of your stop.`
        : `You won't be notified about ${route.busNumber}.`
    );
  };

  const handleTrackPress = (route: BusRoute) => {
    router.push({ pathname: '/track', params: { routeId: route.id } });
  };

  const activePickupStop =
    UNIVERSITY_STOPS.find((s) => s.id === profile?.defaultPickupId) || UNIVERSITY_STOPS[0];

  const q = searchQuery.toLowerCase();
  const filteredRoutes = MOCK_BUS_ROUTES.filter((route) => {
    const matchesSearch =
      route.busNumber.toLowerCase().includes(q) ||
      route.routeName.toLowerCase().includes(q) ||
      route.stops.some((s) => s.name.toLowerCase().includes(q));
    return (
      route.direction === directionMode &&
      matchesSearch &&
      (selectedFilter === 'All' || route.status === selectedFilter)
    );
  });

  const firstName = profile?.fullName?.split(' ')[0];

  const nextFilter = () =>
    setSelectedFilter((f) => FILTERS[(FILTERS.indexOf(f) + 1) % FILTERS.length]);

  const header = (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <View style={{ flex: 1 }}>
          <Tap
            style={styles.location}
            onPress={() => setShowPickupModal(true)}
            accessibilityLabel={`Pick-up stop: ${activePickupStop.name}. Change stop`}
            depth={0.97}
          >
            <Ionicons name="location-outline" size={20} color={C.ink} />
            <Text style={styles.locationText} numberOfLines={1}>
              {activePickupStop.shortName}
            </Text>
            <Ionicons name="chevron-down" size={16} color={C.ink} />
          </Tap>
          <Text style={[T.hero, styles.greetGrey]} accessibilityRole="header">
            {greeting()},
          </Text>
          <Text style={T.hero}>{firstName || 'rider'}</Text>
        </View>
        <Tap style={styles.avatar} onPress={() => router.push('/profile')} accessibilityLabel="Open your transit pass">
          {profile?.idCardImage ? (
            <Image source={{ uri: profile.idCardImage }} style={styles.avatarImg} contentFit="cover" />
          ) : (
            <Text style={styles.avatarText}>{(firstName ?? 'M').charAt(0)}</Text>
          )}
        </Tap>
      </View>

      <View style={styles.search}>
        <Ionicons name="search-outline" size={20} color={C.ink} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search bus, route or stop"
          placeholderTextColor={C.muted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
          clearButtonMode="while-editing"
          accessibilityLabel="Search buses"
        />
      </View>

      <View style={styles.chipRow}>
        {DIRECTIONS.map((d) => {
          const on = directionMode === d.value;
          return (
            <Tap
              key={d.value}
              haptic
              style={[styles.chip, on && styles.chipOn]}
              onPress={() => setDirectionMode(d.value)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
            >
              <Text style={[styles.chipText, on && styles.chipTextOn]}>{d.label}</Text>
            </Tap>
          );
        })}
      </View>

      <View style={styles.sectionRow}>
        <Text style={T.title}>Next buses</Text>
        <Tap
          style={styles.filter}
          onPress={nextFilter}
          accessibilityLabel={`Showing ${FILTER_LABEL[selectedFilter]}. Tap to change`}
        >
          <Text style={styles.filterText}>{FILTER_LABEL[selectedFilter]}</Text>
          <Ionicons name="swap-vertical" size={14} color={C.ink} />
        </Tap>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <Animated.FlatList
        data={filteredRoutes}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        itemLayoutAnimation={LinearTransition.springify().damping(20)}
        renderItem={({ item, index }) => {
          const eta = liveStates[item.id]?.etaMinutesToPickup[activePickupStop.id] || 7;
          return (
            <Animated.View entering={FadeInDown.duration(M.short).delay(index * 50)}>
              <BusCard
                route={item}
                selectedPickupId={activePickupStop.id}
                etaMinutes={eta}
                onTrackPress={handleTrackPress}
                onNotifyToggle={handleToggleNotification}
                isNotificationEnabled={!!notifications[`${item.id}_${activePickupStop.id}`]}
              />
            </Animated.View>
          );
        }}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={T.heading}>No buses match</Text>
            <Text style={[T.small, { textAlign: 'center' }]}>
              Try another search or show all buses.
            </Text>
            <Tap
              style={[styles.chip, styles.chipOn, { marginTop: S.md }]}
              onPress={() => {
                setSearchQuery('');
                setSelectedFilter('All');
              }}
            >
              <Text style={[styles.chipText, styles.chipTextOn]}>Clear filters</Text>
            </Tap>
          </View>
        }
      />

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
  safeArea: { flex: 1, backgroundColor: C.paper },
  list: { paddingHorizontal: S.gutter, paddingBottom: TAB_BAR_SPACE + 48 },
  header: { paddingTop: S.md, paddingBottom: S.lg, gap: S.xl },
  headerTop: { flexDirection: 'row', alignItems: 'flex-start', gap: S.md },
  location: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', minHeight: 36, marginBottom: S.md },
  locationText: { fontSize: 16, color: C.ink, fontWeight: '500', maxWidth: 200 },
  greetGrey: { color: C.faint },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: R.pill,
    backgroundColor: C.card,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: { width: 56, height: 56 },
  avatarText: { color: C.ink, fontSize: 20, fontWeight: '600' },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.sm,
    height: 56,
    paddingHorizontal: S.lg,
    backgroundColor: C.card,
    borderRadius: R.pill,
  },
  searchInput: { flex: 1, fontSize: 16, color: C.ink, height: '100%' },
  chipRow: { flexDirection: 'row', gap: S.sm },
  chip: {
    height: 44,
    paddingHorizontal: S.xl,
    borderRadius: R.pill,
    borderWidth: 1,
    borderColor: C.ruleStrong,
    justifyContent: 'center',
  },
  chipOn: { backgroundColor: C.ink, borderColor: C.ink },
  chipText: { fontSize: 16, fontWeight: '500', color: C.ink },
  chipTextOn: { color: C.onInk },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: S.sm },
  filter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 14,
    borderRadius: R.pill,
    backgroundColor: C.card,
  },
  filterText: { fontSize: 14, fontWeight: '500', color: C.ink },
  empty: { alignItems: 'center', paddingVertical: 48, gap: S.xs },
});
