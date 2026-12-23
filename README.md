<p align="center">
  <img src="docs/banner.webp" alt="MU-Ride app screens: bus list, live map and transit pass" width="100%" />
</p>

<h1 align="center">MU-Ride</h1>

<p align="center">
  Real-time bus tracking for Metropolitan University students in Sylhet.<br />
  See where your bus is, how long it will take to reach your stop, and show your transit pass when you board.
</p>

<p align="center">
  <img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white" />
  <img alt="React Native 0.88" src="https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white" />
  <img alt="Platforms" src="https://img.shields.io/badge/platforms-iOS%20%7C%20Android-lightgrey" />
</p>

---

## Features

**Buses**
- Next buses to campus or back home, each with minutes to your pick-up stop
- Search by bus number, route or stop, and filter by status (on the way or on time)
- Open any bus to see its stops and times, with the stop it's at right now highlighted
- An arrival alert switch on each bus, saved per bus and stop (alerts fire at 500 m)

**Live map**
- Apple Maps view with the route, your pick-up stop and the campus
- Every bus shown as a vehicle icon that moves smoothly between GPS updates and turns to face its direction
- Live ETA, speed and distance left, plus tap-to-call for the driver and the bus's details

**Transit pass**
- A digital student pass with your photo, department and student ID, ready to show when you board

**Onboarding**
- A 3-step setup: your details and pick-up stop, a photo of your student ID, then a preview of your bus

Animations follow the system **Reduce Motion** setting, and every control has a VoiceOver label.

## Tech stack

| Area | Library |
| --- | --- |
| Framework | [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/), React Native 0.88, React 19.3 (React Compiler on) |
| Navigation | [Expo Router](https://docs.expo.dev/router/introduction/) (file-based tabs and stack) |
| Maps | [react-native-maps](https://docs.expo.dev/versions/v58.0.0/sdk/map-view/) (Apple Maps on iOS) |
| Animation | [Reanimated 4](https://docs.swmansion.com/react-native-reanimated/) |
| Graphics | react-native-svg, expo-image |
| Storage | AsyncStorage (profile, pick-up stop and alert settings) |
| Fonts | Plus Jakarta Sans via `@expo-google-fonts` |

## Getting started

You need [Node.js](https://nodejs.org/) (LTS) and the **Expo Go** app on your phone ([iOS](https://apps.apple.com/app/expo-go/id982107779) or [Android](https://play.google.com/store/apps/details?id=host.exp.exponent)).

```bash
git clone https://github.com/sahidDev09/MU-ride.git
cd MU-ride
npm install
npx expo start
```

Scan the QR code with your phone's camera (iOS) or the Expo Go app (Android). Your phone and computer must be on the same Wi-Fi.

If the phone can't connect, start a tunnel instead:

```bash
npx expo start --tunnel
```

> Expo Go only runs the newest SDK. This project targets **SDK 58**, so update Expo Go if it says the project is incompatible.

### Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Start the dev server |
| `npm run ios` | Start and open in the iOS Simulator (needs Xcode) |
| `npm run android` | Start and open on an Android emulator or device |
| `npm run lint` | Run ESLint |

## Project structure

```
app/
  _layout.tsx          Root stack, font loading, theme
  onboarding.tsx       3-step setup flow
  (tabs)/
    _layout.tsx        Tabs with the floating tab bar
    index.tsx          Buses: greeting, search, bus cards
    track.tsx          Live map and bus panel
    profile.tsx        Transit pass
components/
  BusCard.tsx          Bus card with photo, ETA and stops
  LiveTrackerMap.tsx   Map, route, pins and moving vehicles
  TrackerBottomSheet.tsx  Live panel under the map
  RouteTimeline.tsx    Stops and times
  BusArt.tsx           Bus photo and top-down map icon
  ui/                  Buttons, bottom sheet, floating tab bar
constants/
  design.ts            Colours, type, spacing, radii, motion
  mockData.ts          Stops, routes, buses and drivers
services/
  busSimulationService.ts  Simulated GPS feed (updates every 2 s)
  storageService.ts        Saved profile and alert settings
types/
  transit.ts           Shared data types
```

## How it works

There is no backend yet. `busSimulationService` moves each bus along its route every 2 seconds and works out the speed, the distance left and the ETA to every stop. Screens subscribe to it the same way they would to a live GPS feed, so connecting a real source means changing only that service.

The profile, pick-up stop and alert settings are saved on the device with AsyncStorage. Restarting onboarding from the Pass tab resets them.

## Design

The look is white pages, soft grey cards, black pill buttons and chips, a floating black tab bar, and one lime highlight for the active tab. All colours, type sizes, spacing, radii and motion timings live in [`constants/design.ts`](constants/design.ts), so the theme can be changed in one place.

## Current limitations

- **Simulated data.** Bus positions, routes and drivers come from `constants/mockData.ts`, and buses move in straight lines between route points rather than along streets.
- **ID check is simulated.** Any photo passes in this build.
- **Alerts are a prototype.** The simulator sends a local notification when any bus comes within 500 m of any stop, whether or not you turned that alert on. In Expo Go these often fall back to a console log.
- **Maps on Android.** The muted map style is Apple Maps only. Android shows Google Maps and needs a [Google Maps API key](https://docs.expo.dev/versions/v58.0.0/sdk/map-view/) before an app-store build.
- **No web map.** `react-native-maps` has no web version, so the Live tab shows a placeholder on web.
- **Light mode only.**

## Roadmap

- Live GPS feed from the buses
- Push notifications for arrival alerts
- Real student ID verification
- Dark mode
