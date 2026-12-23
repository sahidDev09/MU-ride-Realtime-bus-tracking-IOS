import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BusRoute } from '@/types/transit';
import { RouteTimeline } from './RouteTimeline';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface BusCardProps {
  route: BusRoute;
  selectedPickupId: string;
  etaMinutes?: number;
  onTrackPress: (route: BusRoute) => void;
  onNotifyToggle?: (route: BusRoute) => void;
  isNotificationEnabled?: boolean;
}

export const BusCard: React.FC<BusCardProps> = ({
  route,
  selectedPickupId,
  etaMinutes = 7,
  onTrackPress,
  onNotifyToggle,
  isNotificationEnabled = false,
}) => {
  const [expanded, setExpanded] = useState(false);

  const toggleExpand = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(!expanded);
  };

  const isGoingToUni = route.direction === 'To University';

  return (
    <View style={styles.cardContainer}>
      {/* Header Bar */}
      <View style={styles.cardHeader}>
        <View style={styles.busHeaderGroup}>
          <View style={styles.busIconBadge}>
            <Ionicons name="bus-sharp" size={20} color="#FFFFFF" />
          </View>
          <View>
            <Text style={styles.busNumberText}>{route.busNumber}</Text>
            <View style={styles.directionTag}>
              <Ionicons
                name={isGoingToUni ? 'school-outline' : 'home-outline'}
                size={12}
                color={isGoingToUni ? '#0D9488' : '#8B5CF6'}
              />
              <Text
                style={[
                  styles.directionTagText,
                  { color: isGoingToUni ? '#0F766E' : '#6D28D9' },
                ]}
              >
                {isGoingToUni ? 'Going to University' : 'Returning Home'}
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.statusBadge, { backgroundColor: `${route.statusColor}1F` }]}>
          <View style={[styles.statusDot, { backgroundColor: route.statusColor }]} />
          <Text style={[styles.statusText, { color: route.statusColor }]}>{route.status}</Text>
        </View>
      </View>

      {/* Main Content Info */}
      <View style={styles.cardBody}>
        {/* Route Title with Bus Icon */}
        <View style={styles.routeNameRow}>
          <View style={styles.bodyBusIconBg}>
            <Ionicons name="bus" size={20} color="#0D9488" />
          </View>
          <Text style={styles.routeName}>{route.routeName}</Text>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={16} color="#64748B" />
            <Text style={styles.metaLabel}>Departs:</Text>
            <Text style={styles.metaValue}>{route.nextDepartureTime}</Text>
          </View>

          <View style={styles.metaDivider} />

          <View style={styles.metaItem}>
            <Ionicons name="navigate-outline" size={16} color="#0D9488" />
            <Text style={styles.metaLabel}>ETA to stop:</Text>
            <Text style={styles.etaHighlight}>{etaMinutes} mins</Text>
          </View>
        </View>

        {/* Expandable Timeline Toggle */}
        <TouchableOpacity style={styles.timelineToggleBtn} onPress={toggleExpand} activeOpacity={0.7}>
          <Text style={styles.timelineToggleText}>
            {expanded ? 'Hide Route Timeline' : 'Show Route Timeline & Stops'}
          </Text>
          <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color="#0D9488" />
        </TouchableOpacity>

        {/* Timeline Component */}
        {expanded && (
          <View style={styles.timelineWrapper}>
            <RouteTimeline timeline={route.timeline} selectedStopId={selectedPickupId} />
          </View>
        )}
      </View>

      {/* Card Actions Footer */}
      <View style={styles.cardFooter}>
        <TouchableOpacity
          style={styles.trackButton}
          onPress={() => onTrackPress(route)}
          activeOpacity={0.8}
        >
          <Ionicons name="map" size={18} color="#FFFFFF" />
          <Text style={styles.trackButtonText}>Track Live GPS</Text>
        </TouchableOpacity>

        {onNotifyToggle && (
          <TouchableOpacity
            style={[styles.notifyButton, isNotificationEnabled && styles.notifyButtonActive]}
            onPress={() => onNotifyToggle(route)}
            activeOpacity={0.8}
          >
            <Ionicons
              name={isNotificationEnabled ? 'notifications' : 'notifications-outline'}
              size={18}
              color={isNotificationEnabled ? '#FFFFFF' : '#0D9488'}
            />
            <Text
              style={[
                styles.notifyButtonText,
                isNotificationEnabled && styles.notifyButtonTextActive,
              ]}
            >
              {isNotificationEnabled ? 'Alert Active' : 'Notify Arrival'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  busHeaderGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  busIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  busNumberText: {
    color: '#0F172A',
    fontWeight: '800',
    fontSize: 15,
  },
  directionTag: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  directionTagText: {
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 3,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  cardBody: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  routeNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  bodyBusIconBg: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#CCFBF1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  routeName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaLabel: {
    fontSize: 12,
    color: '#64748B',
    marginLeft: 4,
    marginRight: 4,
  },
  metaValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E293B',
  },
  metaDivider: {
    width: 1,
    height: 16,
    backgroundColor: '#CBD5E1',
    marginHorizontal: 10,
  },
  etaHighlight: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0D9488',
  },
  timelineToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  timelineToggleText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0D9488',
    marginRight: 4,
  },
  timelineWrapper: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 8,
    marginTop: 6,
  },
  cardFooter: {
    flexDirection: 'row',
    padding: 12,
    gap: 10,
    backgroundColor: '#FAFAFA',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  trackButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0D9488',
    paddingVertical: 12,
    borderRadius: 12,
  },
  trackButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
    marginLeft: 6,
  },
  notifyButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0FDFA',
    borderWidth: 1.5,
    borderColor: '#99F6E4',
    paddingVertical: 12,
    borderRadius: 12,
  },
  notifyButtonActive: {
    backgroundColor: '#F59E0B',
    borderColor: '#F59E0B',
  },
  notifyButtonText: {
    color: '#0F766E',
    fontWeight: '700',
    fontSize: 13,
    marginLeft: 6,
  },
  notifyButtonTextActive: {
    color: '#FFFFFF',
  },
});
