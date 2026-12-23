import { BusRoute, BusStop } from '@/types/transit';

export const UNIVERSITY_STOPS: BusStop[] = [
  {
    id: 'stop_rikabibazar',
    name: 'Rikabibazar Point',
    shortName: 'Rikabibazar',
    latitude: 24.8960,
    longitude: 91.8610,
    address: 'Rikabibazar Square, Sylhet',
  },
  {
    id: 'stop_chowhatta',
    name: 'Chowhatta Point',
    shortName: 'Chowhatta',
    latitude: 24.8995,
    longitude: 91.8685,
    address: 'Chowhatta Circle, Sylhet',
  },
  {
    id: 'stop_nayasarak',
    name: 'Nayasarak Crossing',
    shortName: 'Nayasarak',
    latitude: 24.9025,
    longitude: 91.8740,
    address: 'Nayasarak Road, Sylhet',
  },
  {
    id: 'stop_sahi_eidgha',
    name: 'Shahi Eidgah',
    shortName: 'Shahi Eidgah',
    latitude: 24.9080,
    longitude: 91.8790,
    address: 'Shahi Eidgah Avenue, Sylhet',
  },
  {
    id: 'stop_baluchor',
    name: 'Baluchor Point',
    shortName: 'Baluchor',
    latitude: 24.9140,
    longitude: 91.8835,
    address: 'Baluchor Main Road, Sylhet',
  },
  {
    id: 'stop_tilaghor',
    name: 'Tilaghor Point',
    shortName: 'Tilaghor',
    latitude: 24.9030,
    longitude: 91.8890,
    address: 'Tilaghor Intersection, Sylhet',
  },
  {
    id: 'stop_mejortila',
    name: 'MejorTila Point',
    shortName: 'MejorTila',
    latitude: 24.9065,
    longitude: 91.8960,
    address: 'MejorTila Bazaar, Sylhet',
  },
  {
    id: 'stop_shahporan',
    name: 'Shah Poran Gate',
    shortName: 'Shah Poran',
    latitude: 24.9090,
    longitude: 91.9030,
    address: 'Shah Poran Shrine Gate, Sylhet',
  },
  {
    id: 'stop_metropolitan',
    name: 'Metropolitan University Main Campus',
    shortName: 'Metropolitan Univ',
    latitude: 24.9125,
    longitude: 91.9110,
    address: 'Metropolitan University Campus Road, Sylhet',
  },
];

export const MOCK_BUS_ROUTES: BusRoute[] = [
  {
    id: 'bus_rikabibazar_1',
    busNumber: 'Bus #01',
    routeName: 'Rikabibazar Express 1',
    direction: 'To University',
    status: 'In Transit',
    statusColor: '#10B981', // green
    nextDepartureTime: '07:45 AM',
    stops: [
      UNIVERSITY_STOPS[0], // Rikabibazar
      UNIVERSITY_STOPS[1], // Chowhatta
      UNIVERSITY_STOPS[2], // Nayasarak
      UNIVERSITY_STOPS[3], // Shahi Eidgah
      UNIVERSITY_STOPS[4], // Baluchor
      UNIVERSITY_STOPS[8], // Metropolitan
    ],
    pathCoordinates: [
      { latitude: 24.8960, longitude: 91.8610 },
      { latitude: 24.8995, longitude: 91.8685 },
      { latitude: 24.9025, longitude: 91.8740 },
      { latitude: 24.9080, longitude: 91.8790 },
      { latitude: 24.9140, longitude: 91.8835 },
      { latitude: 24.9125, longitude: 91.9110 },
    ],
    timeline: [
      { stopId: 'stop_rikabibazar', stopName: 'Rikabibazar Point', scheduledTime: '07:45 AM', estimatedTime: '07:45 AM', status: 'completed' },
      { stopId: 'stop_chowhatta', stopName: 'Chowhatta Point', scheduledTime: '07:55 AM', estimatedTime: '07:54 AM', status: 'current' },
      { stopId: 'stop_nayasarak', stopName: 'Nayasarak Crossing', scheduledTime: '08:05 AM', estimatedTime: '08:06 AM', status: 'upcoming' },
      { stopId: 'stop_sahi_eidgha', stopName: 'Shahi Eidgah', scheduledTime: '08:15 AM', estimatedTime: '08:16 AM', status: 'upcoming' },
      { stopId: 'stop_baluchor', stopName: 'Baluchor Point', scheduledTime: '08:25 AM', estimatedTime: '08:25 AM', status: 'upcoming' },
      { stopId: 'stop_metropolitan', stopName: 'Metropolitan University', scheduledTime: '08:35 AM', estimatedTime: '08:35 AM', status: 'upcoming' },
    ],
    busDetails: {
      registrationNumber: 'SYLHET-METRO-11-2091',
      capacity: 48,
      model: 'Hyundai Universe Express',
      year: '2023',
    },
    driverDetails: {
      id: 'drv_201',
      name: 'Kamal Ahmed',
      phone: '+8801711998877',
      photoUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=200&auto=format&fit=crop&q=80',
      licenseId: 'DL-882190-SYL',
      rating: 4.9,
    },
  },
  {
    id: 'bus_rikabibazar_2',
    busNumber: 'Bus #02',
    routeName: 'Rikabibazar Express 2',
    direction: 'To University',
    status: 'On Time',
    statusColor: '#3B82F6', // blue
    nextDepartureTime: '08:15 AM',
    stops: [
      UNIVERSITY_STOPS[0], // Rikabibazar
      UNIVERSITY_STOPS[1], // Chowhatta
      UNIVERSITY_STOPS[5], // Tilaghor
      UNIVERSITY_STOPS[6], // MejorTila
      UNIVERSITY_STOPS[7], // Shah Poran
      UNIVERSITY_STOPS[8], // Metropolitan
    ],
    pathCoordinates: [
      { latitude: 24.8960, longitude: 91.8610 },
      { latitude: 24.8995, longitude: 91.8685 },
      { latitude: 24.9030, longitude: 91.8890 },
      { latitude: 24.9065, longitude: 91.8960 },
      { latitude: 24.9090, longitude: 91.9030 },
      { latitude: 24.9125, longitude: 91.9110 },
    ],
    timeline: [
      { stopId: 'stop_rikabibazar', stopName: 'Rikabibazar Point', scheduledTime: '08:15 AM', estimatedTime: '08:15 AM', status: 'upcoming' },
      { stopId: 'stop_chowhatta', stopName: 'Chowhatta Point', scheduledTime: '08:25 AM', estimatedTime: '08:25 AM', status: 'upcoming' },
      { stopId: 'stop_tilaghor', stopName: 'Tilaghor Point', scheduledTime: '08:35 AM', estimatedTime: '08:35 AM', status: 'upcoming' },
      { stopId: 'stop_mejortila', stopName: 'MejorTila Point', scheduledTime: '08:45 AM', estimatedTime: '08:45 AM', status: 'upcoming' },
      { stopId: 'stop_shahporan', stopName: 'Shah Poran Gate', scheduledTime: '08:52 AM', estimatedTime: '08:52 AM', status: 'upcoming' },
      { stopId: 'stop_metropolitan', stopName: 'Metropolitan University', scheduledTime: '09:00 AM', estimatedTime: '09:00 AM', status: 'upcoming' },
    ],
    busDetails: {
      registrationNumber: 'SYLHET-METRO-14-8832',
      capacity: 52,
      model: 'Ashok Leyland Viking',
      year: '2022',
    },
    driverDetails: {
      id: 'drv_202',
      name: 'Tariqul Islam',
      phone: '+8801819776655',
      photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
      licenseId: 'DL-771204-SYL',
      rating: 4.8,
    },
  },
  {
    id: 'bus_kazirbazar',
    busNumber: 'Bus #03',
    routeName: 'Kazirbazar Express',
    direction: 'To University',
    status: 'In Transit',
    statusColor: '#10B981',
    nextDepartureTime: '07:30 AM',
    stops: [
      UNIVERSITY_STOPS[0], // Rikabibazar
      UNIVERSITY_STOPS[2], // Nayasarak
      UNIVERSITY_STOPS[5], // Tilaghor
      UNIVERSITY_STOPS[8], // Metropolitan
    ],
    pathCoordinates: [
      { latitude: 24.8960, longitude: 91.8610 },
      { latitude: 24.9025, longitude: 91.8740 },
      { latitude: 24.9030, longitude: 91.8890 },
      { latitude: 24.9125, longitude: 91.9110 },
    ],
    timeline: [
      { stopId: 'stop_rikabibazar', stopName: 'Rikabibazar Point', scheduledTime: '07:30 AM', estimatedTime: '07:30 AM', status: 'completed' },
      { stopId: 'stop_nayasarak', stopName: 'Nayasarak Crossing', scheduledTime: '07:42 AM', estimatedTime: '07:41 AM', status: 'current' },
      { stopId: 'stop_tilaghor', stopName: 'Tilaghor Point', scheduledTime: '07:55 AM', estimatedTime: '07:56 AM', status: 'upcoming' },
      { stopId: 'stop_metropolitan', stopName: 'Metropolitan University', scheduledTime: '08:10 AM', estimatedTime: '08:10 AM', status: 'upcoming' },
    ],
    busDetails: {
      registrationNumber: 'SYLHET-METRO-09-5431',
      capacity: 45,
      model: 'Isuzu LT Series',
      year: '2023',
    },
    driverDetails: {
      id: 'drv_203',
      name: 'Salim Ullah',
      phone: '+8801912883322',
      photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
      licenseId: 'DL-991032-SYL',
      rating: 4.9,
    },
  },
  {
    id: 'bus_subidbazar',
    busNumber: 'Bus #05',
    routeName: 'Subidbazar Express',
    direction: 'To University',
    status: 'Delayed',
    statusColor: '#F59E0B',
    nextDepartureTime: '08:00 AM',
    stops: [
      UNIVERSITY_STOPS[3], // Shahi Eidgah
      UNIVERSITY_STOPS[4], // Baluchor
      UNIVERSITY_STOPS[6], // MejorTila
      UNIVERSITY_STOPS[8], // Metropolitan
    ],
    pathCoordinates: [
      { latitude: 24.9080, longitude: 91.8790 },
      { latitude: 24.9140, longitude: 91.8835 },
      { latitude: 24.9065, longitude: 91.8960 },
      { latitude: 24.9125, longitude: 91.9110 },
    ],
    timeline: [
      { stopId: 'stop_sahi_eidgha', stopName: 'Shahi Eidgah', scheduledTime: '08:00 AM', estimatedTime: '08:08 AM', status: 'upcoming' },
      { stopId: 'stop_baluchor', stopName: 'Baluchor Point', scheduledTime: '08:12 AM', estimatedTime: '08:20 AM', status: 'upcoming' },
      { stopId: 'stop_mejortila', stopName: 'MejorTila Point', scheduledTime: '08:25 AM', estimatedTime: '08:33 AM', status: 'upcoming' },
      { stopId: 'stop_metropolitan', stopName: 'Metropolitan University', scheduledTime: '08:40 AM', estimatedTime: '08:48 AM', status: 'upcoming' },
    ],
    busDetails: {
      registrationNumber: 'SYLHET-METRO-12-3310',
      capacity: 40,
      model: 'Tata Marcopolo Shuttle',
      year: '2021',
    },
    driverDetails: {
      id: 'drv_204',
      name: 'Nurul Huda',
      phone: '+8801715443322',
      photoUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
      licenseId: 'DL-661298-SYL',
      rating: 4.7,
    },
  },
  {
    id: 'bus_return_1',
    busNumber: 'Bus #07',
    routeName: 'Chondipul Express (Return)',
    direction: 'Returning Home',
    status: 'In Transit',
    statusColor: '#10B981',
    nextDepartureTime: '01:30 PM',
    stops: [
      UNIVERSITY_STOPS[8], // Metropolitan
      UNIVERSITY_STOPS[7], // Shah Poran
      UNIVERSITY_STOPS[6], // MejorTila
      UNIVERSITY_STOPS[5], // Tilaghor
      UNIVERSITY_STOPS[1], // Chowhatta
      UNIVERSITY_STOPS[0], // Rikabibazar
    ],
    pathCoordinates: [
      { latitude: 24.9125, longitude: 91.9110 },
      { latitude: 24.9090, longitude: 91.9030 },
      { latitude: 24.9065, longitude: 91.8960 },
      { latitude: 24.9030, longitude: 91.8890 },
      { latitude: 24.8995, longitude: 91.8685 },
      { latitude: 24.8960, longitude: 91.8610 },
    ],
    timeline: [
      { stopId: 'stop_metropolitan', stopName: 'Metropolitan University', scheduledTime: '01:30 PM', estimatedTime: '01:30 PM', status: 'completed' },
      { stopId: 'stop_shahporan', stopName: 'Shah Poran Gate', scheduledTime: '01:40 PM', estimatedTime: '01:39 PM', status: 'current' },
      { stopId: 'stop_mejortila', stopName: 'MejorTila Point', scheduledTime: '01:48 PM', estimatedTime: '01:49 PM', status: 'upcoming' },
      { stopId: 'stop_tilaghor', stopName: 'Tilaghor Point', scheduledTime: '01:58 PM', estimatedTime: '01:58 PM', status: 'upcoming' },
      { stopId: 'stop_chowhatta', stopName: 'Chowhatta Point', scheduledTime: '02:10 PM', estimatedTime: '02:10 PM', status: 'upcoming' },
      { stopId: 'stop_rikabibazar', stopName: 'Rikabibazar Point', scheduledTime: '02:20 PM', estimatedTime: '02:20 PM', status: 'upcoming' },
    ],
    busDetails: {
      registrationNumber: 'SYLHET-METRO-15-4490',
      capacity: 50,
      model: 'Hyundai Universe',
      year: '2023',
    },
    driverDetails: {
      id: 'drv_205',
      name: 'Zahid Hasan',
      phone: '+8801811554433',
      photoUrl: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200&auto=format&fit=crop&q=80',
      licenseId: 'DL-554411-SYL',
      rating: 4.9,
    },
  },
  {
    id: 'bus_return_2',
    busNumber: 'Bus #09',
    routeName: 'Major Tila & Shah Poran Shuttle',
    direction: 'Returning Home',
    status: 'On Time',
    statusColor: '#3B82F6',
    nextDepartureTime: '04:30 PM',
    stops: [
      UNIVERSITY_STOPS[8], // Metropolitan
      UNIVERSITY_STOPS[7], // Shah Poran
      UNIVERSITY_STOPS[6], // MejorTila
      UNIVERSITY_STOPS[4], // Baluchor
      UNIVERSITY_STOPS[3], // Shahi Eidgah
    ],
    pathCoordinates: [
      { latitude: 24.9125, longitude: 91.9110 },
      { latitude: 24.9090, longitude: 91.9030 },
      { latitude: 24.9065, longitude: 91.8960 },
      { latitude: 24.9140, longitude: 91.8835 },
      { latitude: 24.9080, longitude: 91.8790 },
    ],
    timeline: [
      { stopId: 'stop_metropolitan', stopName: 'Metropolitan University', scheduledTime: '04:30 PM', estimatedTime: '04:30 PM', status: 'upcoming' },
      { stopId: 'stop_shahporan', stopName: 'Shah Poran Gate', scheduledTime: '04:38 PM', estimatedTime: '04:38 PM', status: 'upcoming' },
      { stopId: 'stop_mejortila', stopName: 'MejorTila Point', scheduledTime: '04:46 PM', estimatedTime: '04:46 PM', status: 'upcoming' },
      { stopId: 'stop_baluchor', stopName: 'Baluchor Point', scheduledTime: '04:56 PM', estimatedTime: '04:56 PM', status: 'upcoming' },
      { stopId: 'stop_sahi_eidgha', stopName: 'Shahi Eidgah', scheduledTime: '05:08 PM', estimatedTime: '05:08 PM', status: 'upcoming' },
    ],
    busDetails: {
      registrationNumber: 'SYLHET-METRO-16-1102',
      capacity: 52,
      model: 'Ashok Leyland Viking',
      year: '2022',
    },
    driverDetails: {
      id: 'drv_206',
      name: 'Faruk Hossain',
      phone: '+8801911667788',
      photoUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200&auto=format&fit=crop&q=80',
      licenseId: 'DL-441199-SYL',
      rating: 4.8,
    },
  },
];
