import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  Image,
  Alert,
  Platform,
  Animated,
  Dimensions,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { UserProfile } from '@/types/transit';
import { UNIVERSITY_STOPS } from '@/constants/mockData';
import { storageService } from '@/services/storageService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface OnboardingModalProps {
  visible: boolean;
  onComplete: (profile: UserProfile) => void;
  initialProfile?: UserProfile;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  visible,
  onComplete,
  initialProfile,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Form Fields
  const [fullName, setFullName] = useState(initialProfile?.fullName || 'Alex Vance');
  const [phone, setPhone] = useState(initialProfile?.phone || '+8801712345678');
  const [department, setDepartment] = useState(
    initialProfile?.department || 'Computer Science & Eng (2023)'
  );
  const [studentId, setStudentId] = useState(initialProfile?.studentId || '2023-882-019');
  const [idCardImage, setIdCardImage] = useState<string | null>(
    initialProfile?.idCardImage ||
      'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&auto=format&fit=crop&q=80'
  );
  const [pickupId, setPickupId] = useState<string>(
    initialProfile?.defaultPickupId || 'stop_city_center'
  );

  // Errors state
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Animations
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  const animateTransition = (nextStep: 1 | 2 | 3) => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: nextStep > step ? -30 : 30,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setStep(nextStep);
      slideAnim.setValue(nextStep > step ? 30 : -30);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const validateStep1 = (): boolean => {
    const errs: Record<string, string> = {};
    if (!fullName.trim()) errs.fullName = 'Full name is required';
    if (!phone.trim()) errs.phone = 'Phone number is required';
    if (!studentId.trim()) errs.studentId = 'Student ID number is required';
    if (!department.trim()) errs.department = 'Department is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNextFromStep1 = () => {
    if (validateStep1()) {
      animateTransition(2);
    }
  };

  const handlePickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Denied',
          'Camera roll access is required to select your Student ID photo.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setIdCardImage(result.assets[0].uri);
      }
    } catch (e) {
      console.warn('Image picker error:', e);
      setIdCardImage(
        'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&auto=format&fit=crop&q=80'
      );
    }
  };

  const handleComplete = async () => {
    const profile: UserProfile = {
      fullName: fullName.trim(),
      phone: phone.trim(),
      department: department.trim(),
      studentId: studentId.trim(),
      idCardImage: idCardImage,
      defaultPickupId: pickupId,
      isVerified: true,
      onboardingCompleted: true,
    };

    await storageService.saveUserProfile(profile);
    onComplete(profile);
  };

  return (
    <Modal visible={visible} animationType="fade" transparent={false}>
      <View style={styles.container}>
        {/* Step Indicator Header */}
        <View style={styles.topHeader}>
          {step > 1 ? (
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => animateTransition((step - 1) as 1 | 2)}
              activeOpacity={0.7}
            >
              <Ionicons name="chevron-back" size={24} color="#0F172A" />
            </TouchableOpacity>
          ) : (
            <View style={{ width: 40 }} />
          )}

          {/* Dots Indicator */}
          <View style={styles.dotsContainer}>
            {[1, 2, 3].map((i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  step === i ? styles.dotActive : step > i ? styles.dotCompleted : null,
                ]}
              />
            ))}
          </View>

          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateX: slideAnim }],
            }}
          >
            {/* STEP 1: Student Information */}
            {step === 1 && (
              <View style={styles.stepWrapper}>
                {/* Visual Header Artwork */}
                <View style={styles.heroArtworkContainer}>
                  <View style={styles.cloudBackgroundGradient} />
                  <Image
                    source={require('@/assets/images/onboarding_profile_info.png')}
                    style={styles.heroArtworkImage}
                    resizeMode="contain"
                  />

                  {/* Floating Tags inspired by screenshot */}
                  <View style={[styles.floatingTag, styles.tag1]}>
                    <Ionicons name="person-circle" size={14} color="#EC4899" />
                    <Text style={styles.tagText}>Profile ID</Text>
                  </View>
                  <View style={[styles.floatingTag, styles.tag2]}>
                    <Ionicons name="school" size={14} color="#8B5CF6" />
                    <Text style={styles.tagText}>Campus Auth</Text>
                  </View>
                  <View style={[styles.floatingTag, styles.tag3]}>
                    <Ionicons name="bus" size={14} color="#0D9488" />
                    <Text style={styles.tagText}>Pickup Stop</Text>
                  </View>
                </View>

                {/* Section Title */}
                <View style={styles.titleSection}>
                  <Text style={styles.categoryLabel}>Step 01 • Student Info</Text>
                  <Text style={styles.mainTitle}>Student Profile & Identity</Text>
                  <Text style={styles.description}>
                    Enter your official university details to customize pickup ETAs and route schedules.
                  </Text>
                </View>

                {/* Form Fields */}
                <View style={styles.formCard}>
                  {/* Full Name */}
                  <Text style={styles.fieldLabel}>Full Name *</Text>
                  <View style={[styles.inputBox, errors.fullName && styles.inputError]}>
                    <Ionicons name="person-outline" size={18} color="#64748B" style={styles.inputIcon} />
                    <TextInput
                      style={styles.textInput}
                      placeholder="e.g. Alex Vance"
                      placeholderTextColor="#94A3B8"
                      value={fullName}
                      onChangeText={setFullName}
                    />
                  </View>
                  {errors.fullName ? <Text style={styles.errorMsg}>{errors.fullName}</Text> : null}

                  {/* Phone Number */}
                  <Text style={styles.fieldLabel}>Phone Number *</Text>
                  <View style={[styles.inputBox, errors.phone && styles.inputError]}>
                    <Ionicons name="call-outline" size={18} color="#64748B" style={styles.inputIcon} />
                    <TextInput
                      style={styles.textInput}
                      placeholder="e.g. +8801712345678"
                      placeholderTextColor="#94A3B8"
                      keyboardType="phone-pad"
                      value={phone}
                      onChangeText={setPhone}
                    />
                  </View>
                  {errors.phone ? <Text style={styles.errorMsg}>{errors.phone}</Text> : null}

                  {/* Student ID */}
                  <Text style={styles.fieldLabel}>Student ID Number *</Text>
                  <View style={[styles.inputBox, errors.studentId && styles.inputError]}>
                    <Ionicons name="card-outline" size={18} color="#64748B" style={styles.inputIcon} />
                    <TextInput
                      style={styles.textInput}
                      placeholder="e.g. 2023-882-019"
                      placeholderTextColor="#94A3B8"
                      value={studentId}
                      onChangeText={setStudentId}
                    />
                  </View>
                  {errors.studentId ? <Text style={styles.errorMsg}>{errors.studentId}</Text> : null}

                  {/* Batch / Department */}
                  <Text style={styles.fieldLabel}>Batch / Department *</Text>
                  <View style={[styles.inputBox, errors.department && styles.inputError]}>
                    <Ionicons name="school-outline" size={18} color="#64748B" style={styles.inputIcon} />
                    <TextInput
                      style={styles.textInput}
                      placeholder="e.g. Computer Science & Eng (2023)"
                      placeholderTextColor="#94A3B8"
                      value={department}
                      onChangeText={setDepartment}
                    />
                  </View>
                  {errors.department ? <Text style={styles.errorMsg}>{errors.department}</Text> : null}

                  {/* Pickup Point Selection */}
                  <Text style={styles.fieldLabel}>Default Pick-up Point</Text>
                  <View style={styles.chipsRow}>
                    {UNIVERSITY_STOPS.map((stop) => {
                      const isSelected = stop.id === pickupId;
                      return (
                        <TouchableOpacity
                          key={stop.id}
                          style={[styles.stopChip, isSelected && styles.stopChipActive]}
                          onPress={() => setPickupId(stop.id)}
                          activeOpacity={0.8}
                        >
                          <Ionicons
                            name={isSelected ? 'location' : 'location-outline'}
                            size={16}
                            color={isSelected ? '#FFFFFF' : '#0F766E'}
                          />
                          <Text style={[styles.stopChipText, isSelected && styles.stopChipTextActive]}>
                            {stop.shortName}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Pill Action Button matching Screenshot */}
                <TouchableOpacity
                  style={styles.nextPillButton}
                  onPress={handleNextFromStep1}
                  activeOpacity={0.88}
                >
                  <View style={styles.nextPillSlider}>
                    <Text style={styles.nextPillText}>Next</Text>
                    <Ionicons name="chevron-forward-sharp" size={18} color="#FFFFFF" />
                    <Ionicons name="chevron-forward-sharp" size={18} color="#FFFFFF" style={{ marginLeft: -10 }} />
                  </View>
                </TouchableOpacity>
              </View>
            )}

            {/* STEP 2: ID Card Photo Upload */}
            {step === 2 && (
              <View style={styles.stepWrapper}>
                {/* Visual Header Artwork */}
                <View style={styles.heroArtworkContainer}>
                  <Image
                    source={require('@/assets/images/onboarding_id_card.png')}
                    style={styles.heroArtworkImage}
                    resizeMode="contain"
                  />

                  <View style={[styles.floatingTag, styles.tag1]}>
                    <Ionicons name="camera" size={14} color="#3B82F6" />
                    <Text style={styles.tagText}>ID Scanner</Text>
                  </View>
                  <View style={[styles.floatingTag, styles.tag2]}>
                    <Ionicons name="shield-checkmark" size={14} color="#10B981" />
                    <Text style={styles.tagText}>Verified OCR</Text>
                  </View>
                </View>

                {/* Section Title */}
                <View style={styles.titleSection}>
                  <Text style={styles.categoryLabel}>Step 02 • Verification</Text>
                  <Text style={styles.mainTitle}>Upload Student ID Card</Text>
                  <Text style={styles.description}>
                    Provide a photo of your physical student ID card to complete mock verification.
                  </Text>
                </View>

                {/* Upload Card Preview Box */}
                <View style={styles.uploadCardContainer}>
                  {idCardImage ? (
                    <View style={styles.previewImageWrapper}>
                      <Image source={{ uri: idCardImage }} style={styles.previewImage} />
                      <View style={styles.verifiedBanner}>
                        <Ionicons name="checkmark-circle" size={16} color="#059669" />
                        <Text style={styles.verifiedBannerText}>Status: Verified (Test Mode)</Text>
                      </View>
                      <TouchableOpacity
                        style={styles.reuploadBtn}
                        onPress={handlePickImage}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="camera" size={18} color="#FFFFFF" />
                        <Text style={styles.reuploadText}>Change Photo</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={styles.uploadDropzone}
                      onPress={handlePickImage}
                      activeOpacity={0.8}
                    >
                      <View style={styles.uploadIconBg}>
                        <Ionicons name="cloud-upload" size={32} color="#0D9488" />
                      </View>
                      <Text style={styles.uploadTitle}>Tap to Upload ID Photo</Text>
                      <Text style={styles.uploadSub}>Supports JPG, PNG (Simulated OCR check)</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {/* Verification Info Box */}
                <View style={styles.infoBox}>
                  <Ionicons name="information-circle" size={20} color="#0D9488" style={{ marginRight: 8 }} />
                  <Text style={styles.infoBoxText}>
                    In test mode, uploading any image validates your profile for instant bus pass issuance.
                  </Text>
                </View>

                {/* Pill Action Button */}
                <TouchableOpacity
                  style={styles.nextPillButton}
                  onPress={() => animateTransition(3)}
                  activeOpacity={0.88}
                >
                  <View style={styles.nextPillSlider}>
                    <Text style={styles.nextPillText}>Next</Text>
                    <Ionicons name="chevron-forward-sharp" size={18} color="#FFFFFF" />
                    <Ionicons name="chevron-forward-sharp" size={18} color="#FFFFFF" style={{ marginLeft: -10 }} />
                  </View>
                </TouchableOpacity>
              </View>
            )}

            {/* STEP 3: Welcome & Transit Ready */}
            {step === 3 && (
              <View style={styles.stepWrapper}>
                {/* Visual Header Artwork with generated Bus Illustration */}
                <View style={styles.heroArtworkContainerWelcome}>
                  <Image
                    source={require('@/assets/images/onboarding_bus_welcome.png')}
                    style={styles.heroArtworkImageWelcome}
                    resizeMode="cover"
                  />

                  {/* Floating feature pills around bus graphic */}
                  <View style={[styles.floatingTag, styles.welcomeTag1]}>
                    <Ionicons name="navigate" size={14} color="#0D9488" />
                    <Text style={styles.tagText}>Real-time GPS</Text>
                  </View>
                  <View style={[styles.floatingTag, styles.welcomeTag2]}>
                    <Ionicons name="notifications" size={14} color="#F59E0B" />
                    <Text style={styles.tagText}>Arrival Alerts</Text>
                  </View>
                  <View style={[styles.floatingTag, styles.welcomeTag3]}>
                    <Ionicons name="call" size={14} color="#10B981" />
                    <Text style={styles.tagText}>Driver Contact</Text>
                  </View>
                </View>

                {/* Section Title */}
                <View style={styles.titleSection}>
                  <Text style={styles.categoryLabel}>Step 03 • Ready to Ride</Text>
                  <Text style={styles.mainTitle}>Campus Transit Ready!</Text>
                  <Text style={styles.description}>
                    Say goodbye to missing buses and scheduling uncertainty. Track buses live on an interactive map.
                  </Text>
                </View>

                {/* Features Summary Cards */}
                <View style={styles.featuresGrid}>
                  <View style={styles.featureItem}>
                    <View style={styles.featureIconBg}>
                      <Ionicons name="map-outline" size={20} color="#0D9488" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.featureTitle}>Uber-like Map Tracker</Text>
                      <Text style={styles.featureSub}>Live GPS speed, heading & location.</Text>
                    </View>
                  </View>

                  <View style={styles.featureItem}>
                    <View style={[styles.featureIconBg, { backgroundColor: '#FEF3C7' }]}>
                      <Ionicons name="notifications-outline" size={20} color="#D97706" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.featureTitle}>500m Geofence Alerts</Text>
                      <Text style={styles.featureSub}>Get notified when bus approaches your stop.</Text>
                    </View>
                  </View>
                </View>

                {/* Final Get Started Button */}
                <TouchableOpacity
                  style={styles.getStartedButton}
                  onPress={handleComplete}
                  activeOpacity={0.88}
                >
                  <Text style={styles.getStartedText}>Get Started & Track Buses</Text>
                  <Ionicons name="arrow-forward" size={20} color="#FFFFFF" style={{ marginLeft: 8 }} />
                </TouchableOpacity>
              </View>
            )}
          </Animated.View>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF5FF', // Soft pastel tint inspired by design screenshot
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E2E8F0',
  },
  dotActive: {
    width: 24,
    backgroundColor: '#0F172A',
  },
  dotCompleted: {
    backgroundColor: '#0D9488',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  stepWrapper: {
    flex: 1,
  },
  heroArtworkContainer: {
    height: 220,
    width: '100%',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    marginBottom: 10,
  },
  cloudBackgroundGradient: {
    ...StyleSheet.absoluteFill,
    borderRadius: 24,
    backgroundColor: '#F3E8FF',
    opacity: 0.6,
  },
  heroArtworkImage: {
    width: '100%',
    height: 200,
  },
  heroArtworkContainerWelcome: {
    height: 230,
    width: '100%',
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    marginTop: 10,
    marginBottom: 14,
  },
  heroArtworkImageWelcome: {
    width: '100%',
    height: '100%',
  },
  floatingTag: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E293B',
    marginLeft: 6,
  },
  tag1: { top: 12, left: 10 },
  tag2: { top: 40, right: 10 },
  tag3: { bottom: 12, left: 20 },
  welcomeTag1: { top: 16, left: 16 },
  welcomeTag2: { top: 16, right: 16 },
  welcomeTag3: { bottom: 16, left: 16 },
  titleSection: {
    marginVertical: 12,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0D9488',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  mainTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  description: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 6,
    lineHeight: 20,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
    marginTop: 10,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
  },
  inputError: {
    borderColor: '#EF4444',
  },
  inputIcon: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
  },
  errorMsg: {
    fontSize: 11,
    color: '#EF4444',
    marginTop: 3,
    marginLeft: 2,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  stopChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDFA',
    borderWidth: 1.5,
    borderColor: '#CCFBF1',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  stopChipActive: {
    backgroundColor: '#0D9488',
    borderColor: '#0D9488',
  },
  stopChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F766E',
    marginLeft: 4,
  },
  stopChipTextActive: {
    color: '#FFFFFF',
  },
  nextPillButton: {
    backgroundColor: '#0F172A',
    height: 56,
    borderRadius: 28,
    padding: 6,
    justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 20,
  },
  nextPillSlider: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextPillText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginRight: 8,
  },
  uploadCardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  uploadDropzone: {
    alignItems: 'center',
    paddingVertical: 32,
    borderWidth: 2,
    borderColor: '#0D9488',
    borderStyle: 'dashed',
    borderRadius: 16,
    backgroundColor: '#F0FDFA',
  },
  uploadIconBg: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#CCFBF1',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  uploadTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F766E',
  },
  uploadSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },
  previewImageWrapper: {
    height: 180,
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  verifiedBanner: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  verifiedBannerText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#047857',
    marginLeft: 4,
  },
  reuploadBtn: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  reuploadText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 4,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDFA',
    borderWidth: 1,
    borderColor: '#CCFBF1',
    padding: 14,
    borderRadius: 14,
    marginBottom: 20,
  },
  infoBoxText: {
    flex: 1,
    fontSize: 12,
    color: '#0F766E',
    fontWeight: '500',
  },
  featuresGrid: {
    gap: 10,
    marginBottom: 20,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  featureIconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#CCFBF1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  featureSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  getStartedButton: {
    backgroundColor: '#0D9488',
    height: 56,
    borderRadius: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0D9488',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 20,
  },
  getStartedText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
});
