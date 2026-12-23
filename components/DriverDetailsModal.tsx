import React from 'react';
import { View, Text, StyleSheet, ScrollView, Linking, Alert } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { BusLiveState, BusRoute } from '@/types/transit';
import { Sheet } from './ui/Sheet';
import { Button } from './ui/Tap';
import { C, R, S, T } from '@/constants/design';

interface DriverDetailsModalProps {
  visible: boolean;
  onClose: () => void;
  route: BusRoute;
  liveState?: BusLiveState;
}

export const DriverDetailsModal: React.FC<DriverDetailsModalProps> = ({ visible, onClose, route, liveState }) => {
  const driver = route.driverDetails;
  const bus = route.busDetails;

  const handleCallDriver = () => {
    const phoneNumber = `tel:${driver.phone}`;
    Linking.canOpenURL(phoneNumber)
      .then((supported) => {
        if (!supported) {
          Alert.alert('Call driver', `Driver phone: ${driver.phone}`);
        } else {
          return Linking.openURL(phoneNumber);
        }
      })
      .catch((err) => console.error('Call error:', err));
  };

  const facts: [string, string][] = [
    ['Registration', bus.registrationNumber],
    ['Seats', String(bus.capacity)],
    ['Model', bus.model],
    ['Year', bus.year],
    ['Licence', driver.licenseId],
  ];

  return (
    <Sheet visible={visible} onClose={onClose} title={route.busNumber} subtitle={route.routeName}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.driver}>
          <Image source={{ uri: driver.photoUrl }} style={styles.avatar} contentFit="cover" transition={200} />
          <View style={{ flex: 1 }}>
            <Text style={T.label}>Your driver</Text>
            <Text style={T.heading}>{driver.name}</Text>
            <View style={styles.rating} accessible accessibilityLabel={`Rated ${driver.rating} out of 5`}>
              <Ionicons name="star" size={14} color={C.ink2} />
              <Text style={styles.ratingText}>{driver.rating}</Text>
            </View>
          </View>
        </View>

        <Button label={`Call ${driver.name.split(' ')[0]}`} icon="call" onPress={handleCallDriver} />

        <View style={styles.trip}>
          <Figure value={String(liveState?.speedKmh ?? 34)} unit="km/h" label="Speed" />
          <Figure value={String(liveState?.remainingDistanceKm ?? 4.8)} unit="km" label="Left to go" />
          <Figure value={String(route.stops.length)} unit="" label="Stops" />
        </View>

        <Text style={[T.heading, { marginBottom: S.sm }]}>The bus</Text>
        <View style={styles.facts}>
          {facts.map(([k, v], i) => (
            <View key={k} style={[styles.fact, i > 0 && styles.factRule]}>
              <Text style={styles.factKey}>{k}</Text>
              <Text style={styles.factVal} numberOfLines={1}>
                {v}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </Sheet>
  );
};

function Figure({ value, unit, label }: { value: string; unit: string; label: string }) {
  return (
    <View style={{ flex: 1 }} accessible accessibilityLabel={`${label}: ${value} ${unit}`}>
      <Text style={[T.figure, { fontSize: 26, lineHeight: 30 }]}>
        {value}
        {unit ? <Text style={styles.unit}> {unit}</Text> : null}
      </Text>
      <Text style={T.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  driver: { flexDirection: 'row', alignItems: 'center', gap: S.lg, marginBottom: S.lg },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: C.sunken },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  ratingText: { fontSize: 14, fontWeight: '600', color: C.ink2, fontVariant: ['tabular-nums'] },
  trip: {
    flexDirection: 'row',
    paddingVertical: S.lg,
    marginVertical: S.lg,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: C.rule,
  },
  unit: { fontFamily: undefined, fontSize: 14, color: C.muted, letterSpacing: 0 },
  facts: { backgroundColor: C.surface, borderRadius: R.card, borderWidth: 1, borderColor: C.rule, paddingHorizontal: S.lg },
  fact: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48, gap: S.lg },
  factRule: { borderTopWidth: 1, borderTopColor: C.rule },
  factKey: { fontSize: 15, color: C.muted },
  factVal: { fontSize: 15, color: C.ink, fontWeight: '500', flexShrink: 1, textAlign: 'right' },
});
