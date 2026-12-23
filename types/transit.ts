export type TransitDirection = 'To University' | 'Returning Home';

export interface UserProfile {
  fullName: string;
  phone: string;
  department: string;
  studentId: string;
  idCardImage?: string | null;
  defaultPickupId: string;
  isVerified: boolean;
  onboardingCompleted: boolean;
}

export interface BusStop {
  id: string;
  name: string;
  shortName: string;
  latitude: number;
  longitude: number;
  address: string;
}

export interface BusTimelineItem {
  stopId: string;
  stopName: string;
  scheduledTime: string;
  estimatedTime: string;
  status: 'completed' | 'current' | 'upcoming';
}

export interface BusDetails {
  registrationNumber: string;
  capacity: number;
  model: string;
  year: string;
}

export interface DriverDetails {
  id: string;
  name: string;
  phone: string;
  photoUrl: string;
  licenseId: string;
  rating: number;
}

export interface BusRoute {
  id: string;
  busNumber: string;
  routeName: string;
  direction: TransitDirection;
  status: 'On Time' | 'Delayed' | 'In Transit';
  statusColor: string;
  nextDepartureTime: string;
  stops: BusStop[];
  pathCoordinates: { latitude: number; longitude: number }[];
  timeline: BusTimelineItem[];
  busDetails: BusDetails;
  driverDetails: DriverDetails;
}

export interface BusLiveState {
  busId: string;
  latitude: number;
  longitude: number;
  heading: number; // in degrees
  speedKmh: number;
  remainingDistanceKm: number;
  etaMinutesToPickup: Record<string, number>; // stopId -> ETA in mins
  currentStopIndex: number;
}

export interface ArrivalNotification {
  busId: string;
  stopId: string;
  enabled: boolean;
  geofenceRadiusMeters: number;
}
