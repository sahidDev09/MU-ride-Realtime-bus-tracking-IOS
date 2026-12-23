import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, Alert, Pressable, LayoutChangeEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  FadeInDown,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { MOCK_BUS_ROUTES, UNIVERSITY_STOPS } from '@/constants/mockData';
import { BusRoute, UserProfile, TransitDirection, BusLiveState } from '@/types/transit';
import { storageService } from '@/services/storageService';
import { busSimulationService } from '@/services/busSimulationService';
import { BusCard } from '@/components/BusCard';
import { PickupLocationModal } from '@/components/PickupLocationModal';
import { Tap } from '@/components/ui/Tap';
import { C, M, R, S, T } from '@/constants/design';

const FILTERS = ['All', 'In Transit', 'On Time'] as const;
const FILTER_LABEL: Record<(typeof FILTERS)[number], string> = {
  All: 'All buses',
  'In Transit': 'In transit',
  'On Time': 'On time',
};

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

  const header = (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <View style={{ flex: 1 }}>
          <Text style={T.label}>Metropolitan University buses</Text>
          <Text style={[T.hero, styles.greeting]} accessibilityRole="header">
            {greeting()}
            {firstName ? `, ${firstName}` : ''}
          </Text>
        </View>
        <Tap
          style={styles.avatar}
          onPress={() => router.push('/profile')}
          accessibilityLabel="Open your transit pass"
        >
          <Text style={styles.avatarText}>{(firstName ?? 'M').charAt(0)}</Text>
        </Tap>
      </View>

      <Tap
        style={styles.stopRow}
        onPress={() => setShowPickupModal(true)}
        accessibilityLabel={`Pick-up stop: ${activePickupStop.name}. Change stop`}
        depth={0.985}
      >
        <Ionicons name="location" size={20} color={C.accent} />
        <View style={{ flex: 1 }}>
          <Text style={T.label}>Your pick-up stop</Text>
          <Text style={T.heading} numberOfLines={1}>
            {activePickupStop.name}
          </Text>
        </View>
        <Text style={styles.change}>Change</Text>
      </Tap>

      <Segmented
        value={directionMode}
        onChange={setDirectionMode}
        options={[
          { value: 'To University', label: 'To campus', icon: 'school-outline' },
          { value: 'Returning Home', label: 'Going home', icon: 'home-outline' },
        ]}
      />

      <View style={styles.search}>
        <Ionicons name="search" size={18} color={C.muted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search bus, route or stop"
          placeholderTextColor={C.faint}
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
          clearButtonMode="while-editing"
          accessibilityLabel="Search buses"
        />
      </View>

      <View style={styles.filterRow}>
        {FILTERS.map((filter) => {
          const on = selectedFilter === filter;
          return (
            <Tap
              key={filter}
              style={[styles.chip, on && styles.chipOn]}
              onPress={() => setSelectedFilter(filter)}
              accessibilityState={{ selected: on }}
            >
              <Text style={[styles.chipText, on && styles.chipTextOn]}>{FILTER_LABEL[filter]}</Text>
            </Tap>
          );
        })}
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

type SegOption<V> = { value: V; label: string; icon: keyof typeof Ionicons.glyphMap };

/** Two-way switch whose thumb slides to the chosen side. */
function Segmented<V extends string>({
  value,
  onChange,
  options,
}: {
  value: V;
  onChange: (v: V) => void;
  options: [SegOption<V>, SegOption<V>];
}) {
  const [half, setHalf] = useState(0);
  const x = useSharedValue(0);
  const idx = options.findIndex((o) => o.value === value);

  useEffect(() => {
    x.set(withSpring(idx * half, M.spring));
  }, [idx, half, x]);

  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View
      style={styles.seg}
      accessibilityRole="tablist"
      onLayout={(e: LayoutChangeEvent) => setHalf((e.nativeEvent.layout.width - 8) / 2)}
    >
      {half > 0 && <Animated.View style={[styles.segThumb, { width: half }, thumb]} />}
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            style={styles.segItem}
            onPress={() => onChange(o.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
          >
            <Ionicons name={o.icon} size={17} color={on ? C.ink : C.muted} />
            <Text style={[styles.segText, on && { color: C.ink }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.paper },
  list: { paddingHorizontal: S.gutter, paddingBottom: 40 },
  header: { paddingTop: S.md, paddingBottom: S.lg, gap: S.lg },
  headerTop: { flexDirection: 'row', alignItems: 'flex-start', gap: S.md },
  greeting: { marginTop: S.xs },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: R.pill,
    backgroundColor: C.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: C.onInk, fontSize: 18, fontWeight: '600' },
  stopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.md,
    paddingVertical: S.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: C.rule,
  },
  change: { fontSize: 15, fontWeight: '600', color: C.accent },
  seg: {
    flexDirection: 'row',
    backgroundColor: C.sunken,
    borderRadius: R.control + 2,
    padding: 4,
  },
  segThumb: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: R.control,
    backgroundColor: C.surface,
    shadowColor: '#0C2A1E',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  segItem: {
    flex: 1,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  segText: { fontSize: 15, fontWeight: '600', color: C.muted },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.sm,
    height: 48,
    paddingHorizontal: S.md,
    backgroundColor: C.surface,
    borderRadius: R.control,
    borderWidth: 1,
    borderColor: C.rule,
  },
  searchInput: { flex: 1, fontSize: 16, color: C.ink, height: '100%' },
  filterRow: { flexDirection: 'row', gap: S.sm },
  chip: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: R.pill,
    borderWidth: 1,
    borderColor: C.ruleStrong,
    justifyContent: 'center',
  },
  chipOn: { backgroundColor: C.ink, borderColor: C.ink },
  chipText: { fontSize: 14, fontWeight: '500', color: C.ink2 },
  chipTextOn: { color: C.onInk },
  empty: { alignItems: 'center', paddingVertical: 48, gap: S.xs },
});
