import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Image,
  TouchableOpacity,
  ScrollView,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BusLiveState, BusRoute } from '@/types/transit';

interface DriverDetailsModalProps {
  visible: boolean;
  onClose: () => void;
  route: BusRoute;
  liveState?: BusLiveState;
}

export const DriverDetailsModal: React.FC<DriverDetailsModalProps> = ({
  visible,
  onClose,
  route,
  liveState,
}) => {
  const driver = route.driverDetails;
  const bus = route.busDetails;

  const handleCallDriver = () => {
    const phoneNumber = `tel:${driver.phone}`;
    Linking.canOpenURL(phoneNumber)
      .then((supported) => {
        if (!supported) {
          Alert.alert('Call Driver', `Driver Phone: ${driver.phone}`);
        } else {
          return Linking.openURL(phoneNumber);
        }
      })
      .catch((err) => console.error('Call error:', err));
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          {/* Close Handle */}
          <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.7}>
            <Ionicons name="close" size={24} color="#64748B" />
          </TouchableOpacity>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {/* Header Title */}
            <Text style={styles.headerTitle}>Bus & Driver Information</Text>
            <Text style={styles.headerSubtitle}>{route.busNumber} • {route.routeName}</Text>

            {/* Driver Profile Card */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Driver Meta</Text>
              <View style={styles.driverProfileCard}>
                <Image source={{ uri: driver.photoUrl }} style={styles.driverAvatar} />
                <View style={styles.driverMeta}>
                  <Text style={styles.driverName}>{driver.name}</Text>
                  <Text style={styles.licenseId}>License: {driver.licenseId}</Text>
                  
                  <View style={styles.ratingRow}>
                    <Ionicons name="star" size={16} color="#F59E0B" />
                    <Text style={styles.ratingText}>{driver.rating} / 5.0 Rating</Text>
                  </View>
                </View>
              </View>

              {/* Direct Tap-to-Call Button */}
              <TouchableOpacity style={styles.callButton} onPress={handleCallDriver} activeOpacity={0.85}>
                <Ionicons name="call" size={20} color="#FFFFFF" />
                <Text style={styles.callButtonText}>Call Driver ({driver.phone})</Text>
              </TouchableOpacity>
            </View>

            {/* Bus Metadata Card */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Vehicle Specifications</Text>
              <View style={styles.specGrid}>
                <View style={styles.specCard}>
                  <Ionicons name="car-outline" size={20} color="#0D9488" />
                  <Text style={styles.specLabel}>Registration</Text>
                  <Text style={styles.specValue}>{bus.registrationNumber}</Text>
                </View>

                <View style={styles.specCard}>
                  <Ionicons name="people-outline" size={20} color="#0D9488" />
                  <Text style={styles.specLabel}>Capacity</Text>
                  <Text style={styles.specValue}>{bus.capacity} Seats</Text>
                </View>

                <View style={styles.specCard}>
                  <Ionicons name="bus-outline" size={20} color="#0D9488" />
                  <Text style={styles.specLabel}>Vehicle Model</Text>
                  <Text style={styles.specValue}>{bus.model}</Text>
                </View>

                <View style={styles.specCard}>
                  <Ionicons name="calendar-outline" size={20} color="#0D9488" />
                  <Text style={styles.specLabel}>Year</Text>
                  <Text style={styles.specValue}>{bus.year}</Text>
                </View>
              </View>
            </View>

            {/* Live Route Metrics Summary */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Live Telemetry Summary</Text>
              <View style={styles.telemetryCard}>
                <View style={styles.telemetryItem}>
                  <Text style={styles.telemetryValue}>{route.stops.length}</Text>
                  <Text style={styles.telemetryLabel}>Total Stops</Text>
                </View>

                <View style={styles.telemetryDivider} />

                <View style={styles.telemetryItem}>
                  <Text style={styles.telemetryValue}>{liveState?.speedKmh || 34} km/h</Text>
                  <Text style={styles.telemetryLabel}>Current Speed</Text>
                </View>

                <View style={styles.telemetryDivider} />

                <View style={styles.telemetryItem}>
                  <Text style={styles.telemetryValue}>{liveState?.remainingDistanceKm || 4.8} km</Text>
                  <Text style={styles.telemetryLabel}>Remaining</Text>
                </View>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '85%',
    padding: 24,
    position: 'relative',
  },
  closeBtn: {
    position: 'absolute',
    top: 20,
    right: 20,
    zIndex: 10,
    backgroundColor: '#F1F5F9',
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#0D9488',
    fontWeight: '600',
    marginTop: 2,
    marginBottom: 20,
  },
  sectionContainer: {
    marginBottom: 22,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  driverProfileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  driverAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#CBD5E1',
  },
  driverMeta: {
    flex: 1,
    marginLeft: 16,
  },
  driverName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  licenseId: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#D97706',
    marginLeft: 4,
  },
  callButton: {
    backgroundColor: '#059669',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    borderRadius: 14,
    marginTop: 12,
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  callButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 8,
  },
  specGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  specCard: {
    width: '48%',
    backgroundColor: '#F0FDFA',
    borderWidth: 1,
    borderColor: '#CCFBF1',
    borderRadius: 14,
    padding: 14,
  },
  specLabel: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 6,
  },
  specValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F766E',
    marginTop: 2,
  },
  telemetryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 18,
  },
  telemetryItem: {
    flex: 1,
    alignItems: 'center',
  },
  telemetryValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2DD4BF',
  },
  telemetryLabel: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 4,
  },
  telemetryDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#334155',
  },
});
