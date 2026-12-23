import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  DimensionValue,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BusLiveState, BusRoute } from '@/types/transit';
import { UNIVERSITY_STOPS } from '@/constants/mockData';

interface LiveTrackerMapProps {
  route: BusRoute;
  liveState: BusLiveState;
  selectedPickupId: string;
}

export const LiveTrackerMap: React.FC<LiveTrackerMapProps> = ({
  route,
  liveState,
  selectedPickupId,
}) => {
  const [mapMode, setMapMode] = useState<'fit' | 'bus' | 'stop'>('bus');

  // Calculate user pickup stop coordinate
  const userStop = UNIVERSITY_STOPS.find((s) => s.id === selectedPickupId) || UNIVERSITY_STOPS[0];
  const campusStop = UNIVERSITY_STOPS[UNIVERSITY_STOPS.length - 1]; // Metropolitan University

  // Map canvas coordinate bounds covering Sylhet city & Metropolitan University
  const minLat = 24.8900;
  const maxLat = 24.9200;
  const minLng = 91.8550;
  const maxLng = 91.9150;

  // Convert lat/lng to percentage coordinates on card canvas
  const getPercentPos = (lat: number, lng: number): { top: DimensionValue; left: DimensionValue } => {
    const y = ((maxLat - lat) / (maxLat - minLat)) * 80 + 10;
    const x = ((lng - minLng) / (maxLng - minLng)) * 80 + 10;
    const topStr: DimensionValue = `${Math.max(5, Math.min(90, y))}%`;
    const leftStr: DimensionValue = `${Math.max(5, Math.min(90, x))}%`;
    return {
      top: topStr,
      left: leftStr,
    };
  };

  const busPos = getPercentPos(liveState.latitude, liveState.longitude);
  const userPos = getPercentPos(userStop.latitude, userStop.longitude);
  const campusPos = getPercentPos(campusStop.latitude, campusStop.longitude);

  return (
    <View style={styles.mapContainer}>
      {/* Visual Map Grid & Stylized Canvas */}
      <View style={styles.canvasBackground}>
        {/* Decorative Grid Lines representing Sylhet roads */}
        <View style={styles.gridHorizontal1} />
        <View style={styles.gridHorizontal2} />
        <View style={styles.gridVertical1} />
        <View style={styles.gridVertical2} />

        {/* Route Path Polyline Visualizer */}
        {route.pathCoordinates.map((pt, idx) => {
          if (idx === route.pathCoordinates.length - 1) return null;
          const p1 = getPercentPos(pt.latitude, pt.longitude);

          return (
            <View
              key={`segment_${idx}`}
              style={[
                styles.routePathDot,
                {
                  top: p1.top,
                  left: p1.left,
                },
              ]}
            />
          );
        })}

        {/* Metropolitan University Campus Marker */}
        <View style={[styles.markerWrapper, { top: campusPos.top, left: campusPos.left }]}>
          <View style={styles.campusPin}>
            <Ionicons name="school" size={18} color="#FFFFFF" />
          </View>
          <View style={styles.markerTooltip}>
            <Text style={styles.markerTooltipText}>{campusStop.shortName}</Text>
          </View>
        </View>

        {/* Student Pickup Marker */}
        <View style={[styles.markerWrapper, { top: userPos.top, left: userPos.left }]}>
          <View style={styles.userPinPulse} />
          <View style={styles.userPin}>
            <Ionicons name="location" size={20} color="#FFFFFF" />
          </View>
          <View style={[styles.markerTooltip, styles.userMarkerTooltip]}>
            <Text style={styles.userMarkerTooltipText}>Your Pickup: {userStop.shortName}</Text>
          </View>
        </View>

        {/* Live Animated Bus Marker */}
        <View style={[styles.markerWrapper, { top: busPos.top, left: busPos.left, zIndex: 10 }]}>
          <View
            style={[
              styles.busPinContainer,
              { transform: [{ rotate: `${liveState.heading}deg` }] },
            ]}
          >
            <Ionicons name="bus" size={22} color="#FFFFFF" />
          </View>
          <View style={styles.busMarkerTooltip}>
            <View style={styles.livePulseDot} />
            <Text style={styles.busMarkerTooltipText}>
              {route.busNumber} • {liveState.speedKmh} km/h
            </Text>
          </View>
        </View>
      </View>

      {/* Map Control Buttons Overlay */}
      <View style={styles.mapControlsOverlay}>
        <TouchableOpacity
          style={[styles.controlBtn, mapMode === 'bus' && styles.controlBtnActive]}
          onPress={() => setMapMode('bus')}
          activeOpacity={0.8}
        >
          <Ionicons name="bus-outline" size={18} color={mapMode === 'bus' ? '#FFFFFF' : '#0D9488'} />
          <Text style={[styles.controlBtnText, mapMode === 'bus' && styles.controlBtnTextActive]}>
            Recenter Bus
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlBtn, mapMode === 'stop' && styles.controlBtnActive]}
          onPress={() => setMapMode('stop')}
          activeOpacity={0.8}
        >
          <Ionicons name="location-outline" size={18} color={mapMode === 'stop' ? '#FFFFFF' : '#0D9488'} />
          <Text style={[styles.controlBtnText, mapMode === 'stop' && styles.controlBtnTextActive]}>
            My Stop
          </Text>
        </TouchableOpacity>
      </View>

      {/* Map Watermark & Info Header */}
      <View style={styles.mapWatermark}>
        <Ionicons name="map" size={14} color="#64748B" />
        <Text style={styles.watermarkText}>Metropolitan University Transit Map</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  mapContainer: {
    height: 320,
    width: '100%',
    backgroundColor: '#0F172A',
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#334155',
  },
  canvasBackground: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#0F172A',
  },
  gridHorizontal1: {
    position: 'absolute',
    top: '30%',
    left: 0,
    right: 0,
    height: 12,
    backgroundColor: '#1E293B',
    opacity: 0.6,
  },
  gridHorizontal2: {
    position: 'absolute',
    top: '70%',
    left: 0,
    right: 0,
    height: 16,
    backgroundColor: '#1E293B',
    opacity: 0.6,
  },
  gridVertical1: {
    position: 'absolute',
    left: '35%',
    top: 0,
    bottom: 0,
    width: 14,
    backgroundColor: '#1E293B',
    opacity: 0.6,
  },
  gridVertical2: {
    position: 'absolute',
    left: '75%',
    top: 0,
    bottom: 0,
    width: 14,
    backgroundColor: '#1E293B',
    opacity: 0.6,
  },
  routePathDot: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#0D9488',
    opacity: 0.7,
  },
  markerWrapper: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ translateX: -18 }, { translateY: -18 }],
  },
  busPinContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#0D9488',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#0D9488',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  busMarkerTooltip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#0D9488',
  },
  livePulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
    marginRight: 6,
  },
  busMarkerTooltipText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  userPin: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  userPinPulse: {
    position: 'absolute',
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(245, 158, 11, 0.25)',
  },
  markerTooltip: {
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 4,
  },
  markerTooltipText: {
    color: '#E2E8F0',
    fontSize: 10,
    fontWeight: '600',
  },
  userMarkerTooltip: {
    backgroundColor: '#F59E0B',
  },
  userMarkerTooltipText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  campusPin: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#0D9488',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  mapControlsOverlay: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    gap: 8,
  },
  controlBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  controlBtnActive: {
    backgroundColor: '#0D9488',
  },
  controlBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0D9488',
    marginLeft: 4,
  },
  controlBtnTextActive: {
    color: '#FFFFFF',
  },
  mapWatermark: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  watermarkText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 6,
  },
});
