import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { UserProfile } from '@/types/transit';
import { UNIVERSITY_STOPS } from '@/constants/mockData';
import { storageService, DEFAULT_USER_PROFILE } from '@/services/storageService';
import { Button } from '@/components/ui/Tap';
import { C, M, R, S, T, shadow } from '@/constants/design';

const PLACEHOLDER_PHOTO =
  'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&auto=format&fit=crop&q=80';

// Fixed bar widths so the code reads as a code, not noise.
const BARS = [3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 1, 4, 2, 1, 3, 1, 2, 2, 1, 4, 1, 3, 1, 1, 2, 4, 1, 2, 1, 3, 2, 1];

export default function ProfileScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);

  // Reload when the tab regains focus, so edits from onboarding show up.
  useFocusEffect(
    useCallback(() => {
      storageService.getUserProfile().then(setProfile);
    }, [])
  );

  const handleResetOnboarding = async () => {
    Alert.alert('Restart onboarding?', 'Your details will be reset so you can go through setup again.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Restart',
        style: 'destructive',
        onPress: async () => {
          await storageService.saveUserProfile({ ...DEFAULT_USER_PROFILE, onboardingCompleted: false });
          router.replace('/onboarding' as any);
        },
      },
    ]);
  };

  const stop = UNIVERSITY_STOPS.find((s) => s.id === profile?.defaultPickupId) || UNIVERSITY_STOPS[1];
  const studentId = profile?.studentId || '2023-882-019';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={T.hero} accessibilityRole="header">
          Transit pass
        </Text>
        <Text style={[T.small, { marginTop: S.xs }]}>Show this when you board.</Text>

        <Animated.View entering={FadeInDown.duration(M.short)} style={styles.pass}>
          <View style={styles.passTop}>
            <View style={styles.uni}>
              <Ionicons name="school" size={16} color={C.onInk} />
              <Text style={styles.uniName}>Metropolitan University</Text>
            </View>
            <View style={styles.verified}>
              <Ionicons name="checkmark-circle" size={14} color={C.mintStrong} />
              <Text style={styles.verifiedText}>Verified</Text>
            </View>
          </View>

          <View style={styles.identity}>
            <Image
              source={{ uri: profile?.idCardImage || PLACEHOLDER_PHOTO }}
              style={styles.photo}
              contentFit="cover"
              transition={200}
              accessibilityLabel="Your ID photo"
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.name} numberOfLines={2}>
                {profile?.fullName || 'Alex Vance'}
              </Text>
              <Text style={styles.dept} numberOfLines={2}>
                {profile?.department || 'Computer Science & Eng'}
              </Text>
            </View>
          </View>

          <View>
            <Text style={styles.idLabel}>Student ID</Text>
            <Text style={[T.figure, styles.idNum]} accessibilityLabel={`Student ID ${studentId.split('').join(' ')}`}>
              {studentId}
            </Text>
          </View>

          <View style={styles.code} accessible accessibilityLabel="Boarding code">
            <View style={styles.bars}>
              {BARS.map((w, i) => (
                <View key={i} style={[styles.bar, { width: w * 1.5 }]} />
              ))}
            </View>
            <Text style={styles.codeText}>Test mode pass</Text>
          </View>
        </Animated.View>

        <View style={styles.list}>
          <Row icon="location-outline" label="Pick-up stop" value={stop.name} sub={stop.address} />
          <View style={styles.rule} />
          <Row
            icon="shield-checkmark-outline"
            label="ID check"
            value="Verified in test mode"
            sub="The photo check is simulated in this build."
          />
        </View>

        <View style={{ gap: S.sm }}>
          <Button label="Edit details" icon="create-outline" onPress={() => router.push('/onboarding' as any)} />
          <Button label="Restart onboarding" icon="refresh" variant="secondary" onPress={handleResetOnboarding} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({
  icon,
  label,
  value,
  sub,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}: ${value}. ${sub}`}>
      <Ionicons name={icon} size={22} color={C.ink2} style={{ marginTop: 2 }} />
      <View style={{ flex: 1 }}>
        <Text style={T.label}>{label}</Text>
        <Text style={T.bodyStrong}>{value}</Text>
        <Text style={[T.small, { marginTop: 1 }]}>{sub}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.paper },
  scroll: { padding: S.gutter, paddingBottom: 48 },
  pass: {
    marginTop: S.xl,
    marginBottom: S.xxl,
    backgroundColor: C.ink,
    borderRadius: 20,
    padding: S.xl,
    gap: S.xl,
    ...shadow.lift,
  },
  passTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  uni: { flexDirection: 'row', alignItems: 'center', gap: S.sm },
  uniName: { color: C.onInk, fontSize: 14, fontWeight: '600' },
  verified: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  verifiedText: { color: C.mintStrong, fontSize: 13, fontWeight: '600' },
  identity: { flexDirection: 'row', alignItems: 'center', gap: S.lg },
  photo: { width: 76, height: 92, borderRadius: R.control, backgroundColor: C.ink2 },
  name: { ...T.title, color: C.onInk },
  dept: { fontSize: 14, color: C.inkMuted, marginTop: 4, lineHeight: 19 },
  idLabel: { fontSize: 13, color: C.inkMuted, fontWeight: '500' },
  idNum: { fontSize: 34, lineHeight: 38, color: C.onInk, marginTop: 2 },
  code: {
    backgroundColor: C.paper,
    borderRadius: R.control,
    paddingVertical: S.md,
    alignItems: 'center',
    gap: S.sm,
  },
  bars: { flexDirection: 'row', height: 40, gap: 2.5 },
  bar: { height: '100%', backgroundColor: C.ink },
  codeText: { fontSize: 13, color: C.muted, fontWeight: '500' },
  list: {
    backgroundColor: C.surface,
    borderRadius: R.card,
    borderWidth: 1,
    borderColor: C.rule,
    paddingHorizontal: S.lg,
    marginBottom: S.xl,
  },
  row: { flexDirection: 'row', gap: S.md, paddingVertical: S.lg },
  rule: { height: 1, backgroundColor: C.rule, marginLeft: 34 },
});
