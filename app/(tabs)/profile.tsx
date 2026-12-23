import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { UserProfile } from '@/types/transit';
import { UNIVERSITY_STOPS } from '@/constants/mockData';
import { storageService, DEFAULT_USER_PROFILE } from '@/services/storageService';

export default function ProfileScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    const data = await storageService.getUserProfile();
    setProfile(data);
  };

  const handleEditOnboarding = () => {
    router.push('/onboarding' as any);
  };

  const handleResetOnboarding = async () => {
    Alert.alert(
      'Restart Onboarding Flow',
      'This will reset your onboarding state so you can test the full 3-step onboarding flow again.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restart Onboarding',
          style: 'destructive',
          onPress: async () => {
            const resetProfile = { ...DEFAULT_USER_PROFILE, onboardingCompleted: false };
            await storageService.saveUserProfile(resetProfile);
            router.replace('/onboarding' as any);
          },
        },
      ]
    );
  };

  const activePickupStop =
    UNIVERSITY_STOPS.find((s) => s.id === profile?.defaultPickupId) || UNIVERSITY_STOPS[1];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" />

      {/* Header Bar */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Student Transit ID</Text>
          <Text style={styles.headerSubtitle}>Digital Verification & Pass</Text>
        </View>

        {/* Quick Test Onboarding Button in Header */}
        <TouchableOpacity
          style={styles.testHeaderBtn}
          onPress={handleResetOnboarding}
          activeOpacity={0.8}
        >
          <Ionicons name="refresh-circle-outline" size={20} color="#0D9488" />
          <Text style={styles.testHeaderBtnText}>Test Flow</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Digital Student ID Card */}
        <View style={styles.idCardContainer}>
          {/* Card Top Banner */}
          <View style={styles.idCardHeader}>
            <View style={styles.universityLogoRow}>
              <View style={styles.uniBadge}>
                <Ionicons name="school" size={20} color="#0D9488" />
              </View>
              <View>
                <Text style={styles.uniName}>METROPOLITAN UNIVERSITY</Text>
                <Text style={styles.passTitle}>Official Student Transit Pass</Text>
              </View>
            </View>

            <View style={styles.verifiedBadge}>
              <Ionicons name="checkmark-circle" size={14} color="#047857" />
              <Text style={styles.verifiedText}>Verified (Test Mode)</Text>
            </View>
          </View>

          {/* Student Photo & Identity Details */}
          <View style={styles.idCardBody}>
            <Image
              source={{
                uri:
                  profile?.idCardImage ||
                  'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&auto=format&fit=crop&q=80',
              }}
              style={styles.idPhoto}
            />

            <View style={styles.idDetails}>
              <Text style={styles.studentName}>{profile?.fullName || 'Alex Vance'}</Text>
              <Text style={styles.studentDept}>{profile?.department || 'Computer Science & Eng'}</Text>
              
              <View style={styles.idNumBadge}>
                <Text style={styles.idNumLabel}>ID NO:</Text>
                <Text style={styles.idNumValue}>{profile?.studentId || '2023-882-019'}</Text>
              </View>
            </View>
          </View>

          {/* Barcode Mock Visual */}
          <View style={styles.barcodeSection}>
            <View style={styles.barcodeLines}>
              {Array.from({ length: 28 }).map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.barcodeBar,
                    { width: (i % 3 === 0 ? 4 : i % 2 === 0 ? 2 : 1), opacity: i % 5 === 0 ? 0.4 : 1 },
                  ]}
                />
              ))}
            </View>
            <Text style={styles.barcodeText}>PASS-AUTH-88902-VALID</Text>
          </View>
        </View>

        {/* Saved Transit Preferences */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionHeader}>Saved Transit Preferences</Text>

          {/* Preferred Pickup Location Card */}
          <View style={styles.prefCard}>
            <View style={styles.prefIconBg}>
              <Ionicons name="location" size={22} color="#0D9488" />
            </View>
            <View style={styles.prefInfo}>
              <Text style={styles.prefLabel}>Default Pick-up Point</Text>
              <Text style={styles.prefTitle}>{activePickupStop.name}</Text>
              <Text style={styles.prefSubtitle}>{activePickupStop.address}</Text>
            </View>
          </View>

          {/* Verification Status Card */}
          <View style={styles.prefCard}>
            <View style={[styles.prefIconBg, { backgroundColor: '#D1FAE5' }]}>
              <Ionicons name="shield-checkmark" size={22} color="#059669" />
            </View>
            <View style={styles.prefInfo}>
              <Text style={styles.prefLabel}>ID Verification Status</Text>
              <Text style={[styles.prefTitle, { color: '#047857' }]}>Status: Verified (Test Mode)</Text>
              <Text style={styles.prefSubtitle}>Mock OCR verification passed for test build.</Text>
            </View>
          </View>
        </View>

        {/* Actions Row */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.editProfileBtn}
            onPress={handleEditOnboarding}
            activeOpacity={0.85}
          >
            <Ionicons name="create-outline" size={20} color="#FFFFFF" />
            <Text style={styles.editProfileText}>Edit Student Profile</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.resetOnboardingBtn}
            onPress={handleResetOnboarding}
            activeOpacity={0.85}
          >
            <Ionicons name="refresh" size={18} color="#0F766E" />
            <Text style={styles.resetOnboardingText}>Restart Onboarding Flow</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  testHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDFA',
    borderWidth: 1,
    borderColor: '#CCFBF1',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  testHeaderBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F766E',
    marginLeft: 4,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  idCardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#0D9488',
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
    marginBottom: 24,
  },
  idCardHeader: {
    backgroundColor: '#0F172A',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  universityLogoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  uniBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#CCFBF1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  uniName: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  passTitle: {
    color: '#2DD4BF',
    fontSize: 12,
    fontWeight: '600',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  verifiedText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#047857',
    marginLeft: 4,
  },
  idCardBody: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
  },
  idPhoto: {
    width: 80,
    height: 96,
    borderRadius: 12,
    backgroundColor: '#E2E8F0',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  idDetails: {
    flex: 1,
    marginLeft: 16,
  },
  studentName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  studentDept: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  idNumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDFA',
    borderWidth: 1,
    borderColor: '#99F6E4',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 10,
  },
  idNumLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F766E',
    marginRight: 4,
  },
  idNumValue: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0F172A',
  },
  barcodeSection: {
    backgroundColor: '#FAFAFA',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    padding: 12,
    alignItems: 'center',
  },
  barcodeLines: {
    flexDirection: 'row',
    height: 28,
    alignItems: 'center',
    gap: 3,
  },
  barcodeBar: {
    height: '100%',
    backgroundColor: '#1E293B',
  },
  barcodeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 2,
    marginTop: 4,
  },
  sectionContainer: {
    marginBottom: 20,
  },
  sectionHeader: {
    fontSize: 15,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 12,
  },
  prefCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  prefIconBg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#CCFBF1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  prefInfo: {
    flex: 1,
  },
  prefLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  prefTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 2,
  },
  prefSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  actionsContainer: {
    gap: 10,
  },
  editProfileBtn: {
    backgroundColor: '#0D9488',
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0D9488',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  editProfileText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 8,
  },
  resetOnboardingBtn: {
    backgroundColor: '#F0FDFA',
    borderWidth: 1.5,
    borderColor: '#99F6E4',
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetOnboardingText: {
    color: '#0F766E',
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 8,
  },
});
