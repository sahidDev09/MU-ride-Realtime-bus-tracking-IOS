import React from 'react';
import { Tabs } from 'expo-router';
import { FloatingTabBar } from '@/components/ui/FloatingTabBar';

export default function TabLayout() {
  return (
    <Tabs tabBar={(props) => <FloatingTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: 'Buses' }} />
      <Tabs.Screen name="track" options={{ title: 'Live map' }} />
      <Tabs.Screen name="profile" options={{ title: 'Pass' }} />
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}
