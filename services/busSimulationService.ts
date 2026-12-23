import * as Notifications from 'expo-notifications';
import { BusLiveState, BusRoute, BusStop } from '@/types/transit';
import { MOCK_BUS_ROUTES, UNIVERSITY_STOPS } from '@/constants/mockData';

// Configure notification behavior for Expo 54
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// Helper for distance calculation (Haversine formula in KM)
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth radius in KM
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Calculate bearing angle between two coordinates
export function calculateBearing(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const y = Math.sin(dLon) * Math.cos((lat2 * Math.PI) / 180);
  const x =
    Math.cos((lat1 * Math.PI) / 180) * Math.sin((lat2 * Math.PI) / 180) -
    Math.sin((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.cos(dLon);
  let brng = (Math.atan2(y, x) * 180) / Math.PI;
  return (brng + 360) % 360;
}

type SimulationCallback = (states: Record<string, BusLiveState>) => void;

class BusSimulationService {
  private listeners: Set<SimulationCallback> = new Set();
  private timer: ReturnType<typeof setInterval> | null = null;
  private busProgress: Record<string, { segmentIndex: number; progress: number }> = {};
  private busStates: Record<string, BusLiveState> = {};
  private notifiedGeofences: Set<string> = new Set();

  constructor() {
    this.initStates();
  }

  private initStates() {
    MOCK_BUS_ROUTES.forEach((route, index) => {
      const startSeg = index * 2;
      this.busProgress[route.id] = {
        segmentIndex: Math.min(startSeg, route.pathCoordinates.length - 2),
        progress: 0.1,
      };

      const p1 = route.pathCoordinates[this.busProgress[route.id].segmentIndex];
      const p2 = route.pathCoordinates[this.busProgress[route.id].segmentIndex + 1] || p1;

      const etaMap: Record<string, number> = {};
      UNIVERSITY_STOPS.forEach((stop) => {
        const dist = calculateDistanceKm(p1.latitude, p1.longitude, stop.latitude, stop.longitude);
        etaMap[stop.id] = Math.max(1, Math.round(dist * 3));
      });

      this.busStates[route.id] = {
        busId: route.id,
        latitude: p1.latitude,
        longitude: p1.longitude,
        heading: calculateBearing(p1.latitude, p1.longitude, p2.latitude, p2.longitude),
        speedKmh: 34,
        remainingDistanceKm: 4.8,
        etaMinutesToPickup: etaMap,
        currentStopIndex: 1,
      };
    });
  }

  public subscribe(callback: SimulationCallback): () => void {
    this.listeners.add(callback);
    callback(this.busStates);

    if (!this.timer) {
      this.startSimulation();
    }

    return () => {
      this.listeners.delete(callback);
      if (this.listeners.size === 0 && this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    };
  }

  private startSimulation() {
    this.timer = setInterval(() => {
      this.tick();
    }, 2000);
  }

  private tick() {
    MOCK_BUS_ROUTES.forEach((route) => {
      const progInfo = this.busProgress[route.id];
      if (!progInfo) return;

      const coords = route.pathCoordinates;
      if (coords.length < 2) return;

      progInfo.progress += 0.05;
      if (progInfo.progress >= 1.0) {
        progInfo.progress = 0;
        progInfo.segmentIndex = (progInfo.segmentIndex + 1) % (coords.length - 1);
      }

      const p1 = coords[progInfo.segmentIndex];
      const p2 = coords[progInfo.segmentIndex + 1];

      const curLat = p1.latitude + (p2.latitude - p1.latitude) * progInfo.progress;
      const curLng = p1.longitude + (p2.longitude - p1.longitude) * progInfo.progress;
      const heading = calculateBearing(p1.latitude, p1.longitude, p2.latitude, p2.longitude);

      const speedKmh = 30 + Math.floor(Math.sin(Date.now() / 3000) * 12);

      const lastStop = route.stops[route.stops.length - 1];
      const remainingDist = calculateDistanceKm(
        curLat,
        curLng,
        lastStop.latitude,
        lastStop.longitude
      );

      const etaMap: Record<string, number> = {};
      route.stops.forEach((stop) => {
        const d = calculateDistanceKm(curLat, curLng, stop.latitude, stop.longitude);
        const mins = Math.max(1, Math.round((d / Math.max(speedKmh, 20)) * 60));
        etaMap[stop.id] = mins;

        if (d <= 0.5) {
          this.triggerGeofenceAlert(route, stop, d);
        }
      });

      this.busStates[route.id] = {
        busId: route.id,
        latitude: curLat,
        longitude: curLng,
        heading,
        speedKmh,
        remainingDistanceKm: Number(remainingDist.toFixed(1)),
        etaMinutesToPickup: etaMap,
        currentStopIndex: Math.min(progInfo.segmentIndex, route.stops.length - 1),
      };
    });

    this.listeners.forEach((cb) => cb({ ...this.busStates }));
  }

  private async triggerGeofenceAlert(route: BusRoute, stop: BusStop, distKm: number) {
    const key = `${route.id}_${stop.id}`;
    if (this.notifiedGeofences.has(key)) return;

    this.notifiedGeofences.add(key);

    const distMeters = Math.round(distKm * 1000);
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `🚍 Bus ${route.busNumber} Approaching!`,
          body: `${route.routeName} is ${distMeters}m away from ${stop.name}. Be ready at your stop!`,
          sound: true,
          data: { routeId: route.id, stopId: stop.id },
        },
        trigger: null,
      });
    } catch (e) {
      console.log('Local Notification fallback:', route.busNumber, stop.name);
    }
  }

  public getBusState(busId: string): BusLiveState | undefined {
    return this.busStates[busId];
  }
}

export const busSimulationService = new BusSimulationService();
