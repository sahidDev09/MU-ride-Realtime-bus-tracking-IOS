import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BusLiveState, BusRoute } from '@/types/transit';

interface TrackerBottomSheetProps {
  route: BusRoute;
  liveState: BusLiveState;
  selectedPickupName: string;
  isNotificationEnabled: boolean;
  onToggleNotification: () => void;
  onOpenDriverDetails: () => void;
}

export const TrackerBottomSheet: React.FC<TrackerBottomSheetProps> = ({
  route,
  liveState,
  selectedPickupName,
  isNotificationEnabled,
  onToggleNotification,
  onOpenDriverDetails,
}) => {
  const etaMinutes = liveState.etaMinutesToPickup[route.stops[1]?.id || ''] || 7;

  return (
    <View style={styles.sheetContainer}>
      {/* Handle pill */}
      <View style={styles.dragPill} />

      {/* Header Info */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.busTitle}>{route.busNumber} • {route.routeName}</Text>
          <Text style={styles.pickupSubtitle}>Target Stop: {selectedPickupName}</Text>
        </View>

        <View style={styles.etaBadge}>
          <Text style={styles.etaValue}>{etaMinutes}</Text>
          <Text style={styles.etaUnit}>MINS ETA</Text>
        </View>
      </View>

      {/* Stats Bar */}
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Ionicons name="speedometer-outline" size={18} color="#0D9488" />
          <Text style={styles.statLabel}>Current Speed</Text>
          <Text style={styles.statValue}>{liveState.speedKmh} km/h</Text>
        </View>

        <View style={styles.statDivider} />

        <View style={styles.statItem}>
          <Ionicons name="location-outline" size={18} color="#0D9488" />
          <Text style={styles.statLabel}>Distance Left</Text>
          <Text style={styles.statValue}>{liveState.remainingDistanceKm} km</Text>
        </View>

        <View style={styles.statDivider} />

        <View style={styles.statItem}>
          <Ionicons name="pulse-outline" size={18} color="#10B981" />
          <Text style={styles.statLabel}>Signal</Text>
          <Text style={styles.statValue}>Live GPS</Text>
        </View>
      </View>

      {/* Primary Action Buttons */}
      <View style={styles.actionRow}>
        <TouchableOpacity
          style={[styles.notifyBtn, isNotificationEnabled && styles.notifyBtnActive]}
          onPress={onToggleNotification}
          activeOpacity={0.8}
        >
          <Ionicons
            name={isNotificationEnabled ? 'notifications' : 'notifications-outline'}
            size={20}
            color={isNotificationEnabled ? '#FFFFFF' : '#0D9488'}
          />
          <Text style={[styles.notifyBtnText, isNotificationEnabled && styles.notifyBtnTextActive]}>
            {isNotificationEnabled ? '500m Alert On' : 'Notify Me on Arrival'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.detailsBtn}
          onPress={onOpenDriverDetails}
          activeOpacity={0.8}
        >
          <Ionicons name="person-circle-outline" size={20} color="#FFFFFF" />
          <Text style={styles.detailsBtnText}>View Details</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  sheetContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 10,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  dragPill: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  busTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  pickupSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  etaBadge: {
    backgroundColor: '#F0FDFA',
    borderWidth: 1.5,
    borderColor: '#99F6E4',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'center',
  },
  etaValue: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0D9488',
    lineHeight: 22,
  },
  etaUnit: {
    fontSize: 9,
    fontWeight: '800',
    color: '#0F766E',
    marginTop: 1,
  },
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 14,
    marginBottom: 18,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  statValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
    marginTop: 1,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: '#E2E8F0',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  notifyBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0FDFA',
    borderWidth: 1.5,
    borderColor: '#99F6E4',
    paddingVertical: 14,
    borderRadius: 14,
  },
  notifyBtnActive: {
    backgroundColor: '#F59E0B',
    borderColor: '#F59E0B',
  },
  notifyBtnText: {
    color: '#0F766E',
    fontWeight: '700',
    fontSize: 13,
    marginLeft: 6,
  },
  notifyBtnTextActive: {
    color: '#FFFFFF',
  },
  detailsBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F172A',
    paddingVertical: 14,
    borderRadius: 14,
  },
  detailsBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
    marginLeft: 6,
  },
});
