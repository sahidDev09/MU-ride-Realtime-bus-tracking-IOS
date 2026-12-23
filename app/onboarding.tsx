import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, Alert, TextInputProps, KeyboardAvoidingView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  FadeInLeft,
  FadeInRight,
  FadeOut,
  ZoomIn,
  useAnimatedStyle,
  useDerivedValue,
  withSpring,
} from 'react-native-reanimated';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { UserProfile } from '@/types/transit';
import { MOCK_BUS_ROUTES, UNIVERSITY_STOPS } from '@/constants/mockData';
import { storageService } from '@/services/storageService';
import { BusCard } from '@/components/BusCard';
import { Button, Tap } from '@/components/ui/Tap';
import { C, M, R, S, T } from '@/constants/design';

const PLACEHOLDER_PHOTO =
  'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&auto=format&fit=crop&q=80';

type Step = 1 | 2 | 3;

export default function OnboardingScreen() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [forward, setForward] = useState(true);

  // Form state
  const [fullName, setFullName] = useState('Alex Vance');
  const [phone, setPhone] = useState('+8801712345678');
  const [department, setDepartment] = useState('Computer Science & Eng (2023)');
  const [studentId, setStudentId] = useState('2023-882-019');
  const [idCardImage, setIdCardImage] = useState<string | null>(PLACEHOLDER_PHOTO);
  const [pickupId, setPickupId] = useState<string>('stop_city_center');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    storageService.getUserProfile().then((existing) => {
      if (!existing) return;
      if (existing.fullName) setFullName(existing.fullName);
      if (existing.phone) setPhone(existing.phone);
      if (existing.department) setDepartment(existing.department);
      if (existing.studentId) setStudentId(existing.studentId);
      if (existing.idCardImage) setIdCardImage(existing.idCardImage);
      if (existing.defaultPickupId) setPickupId(existing.defaultPickupId);
    });
  }, []);

  const goTo = (next: Step) => {
    setForward(next > step);
    setStep(next);
  };

  const validateStep1 = (): boolean => {
    const errs: Record<string, string> = {};
    if (!fullName.trim()) errs.fullName = 'Enter your full name';
    if (!phone.trim()) errs.phone = 'Enter a phone number';
    if (!studentId.trim()) errs.studentId = 'Enter your student ID';
    if (!department.trim()) errs.department = 'Enter your batch or department';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Photo access needed', 'Allow photo access to choose a picture of your student ID.');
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
      setIdCardImage(PLACEHOLDER_PHOTO);
    }
  };

  const handleComplete = async () => {
    const profile: UserProfile = {
      fullName: fullName.trim(),
      phone: phone.trim(),
      department: department.trim(),
      studentId: studentId.trim(),
      idCardImage,
      defaultPickupId: pickupId,
      isVerified: true,
      onboardingCompleted: true,
    };
    await storageService.saveUserProfile(profile);
    router.replace('/(tabs)' as any);
  };

  const progress = useDerivedValue(() => withSpring(step / 3, M.spring));
  const fill = useAnimatedStyle(() => ({ transform: [{ scaleX: progress.value }] }));
  const entering = (forward ? FadeInRight : FadeInLeft).duration(M.short);
  const stopName = (UNIVERSITY_STOPS.find((s) => s.id === pickupId) ?? UNIVERSITY_STOPS[0]).shortName;
  const previewRoute = MOCK_BUS_ROUTES.find((r) => r.stops.some((s) => s.id === pickupId)) ?? MOCK_BUS_ROUTES[0];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.top}>
        {step > 1 ? (
          <Tap style={styles.back} onPress={() => goTo((step - 1) as Step)} accessibilityLabel="Back">
            <Ionicons name="chevron-back" size={22} color={C.ink} />
          </Tap>
        ) : (
          <View style={styles.back} />
        )}
        <Text style={T.label}>Step {step} of 3</Text>
        <Tap style={styles.skip} onPress={handleComplete} accessibilityLabel="Skip setup">
          <Text style={styles.skipText}>Skip</Text>
        </Tap>
      </View>
      <View style={styles.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 3, now: step }}>
        <Animated.View style={[styles.fill, fill]} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={process.env.EXPO_OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View key={step} entering={entering} exiting={FadeOut.duration(M.micro)}>
            {step === 1 && (
              <View style={styles.step}>
                <Text style={T.hero} accessibilityRole="header">
                  Who is riding?
                </Text>
                <Text style={styles.lede}>These details go on your bus pass.</Text>

                <View style={styles.form}>
                  <Field label="Full name" icon="person-outline" value={fullName} onChangeText={setFullName} error={errors.fullName} autoComplete="name" textContentType="name" />
                  <Field label="Phone" icon="call-outline" value={phone} onChangeText={setPhone} error={errors.phone} keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" />
                  <Field label="Student ID" icon="card-outline" value={studentId} onChangeText={setStudentId} error={errors.studentId} autoCapitalize="none" />
                  <Field label="Batch or department" icon="school-outline" value={department} onChangeText={setDepartment} error={errors.department} />
                </View>

                <Text style={[T.heading, { marginBottom: S.xs }]}>Where do you get on?</Text>
                <Text style={[T.small, { marginBottom: S.md }]}>You can change this any time.</Text>
                <View style={styles.chips}>
                  {UNIVERSITY_STOPS.map((stop) => {
                    const on = stop.id === pickupId;
                    return (
                      <Tap
                        key={stop.id}
                        haptic
                        style={[styles.chip, on && styles.chipOn]}
                        onPress={() => setPickupId(stop.id)}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: on }}
                      >
                        <Text style={[styles.chipText, on && styles.chipTextOn]}>{stop.shortName}</Text>
                      </Tap>
                    );
                  })}
                </View>

                <Button label="Continue" onPress={() => validateStep1() && goTo(2)} style={styles.cta} />
              </View>
            )}

            {step === 2 && (
              <View style={styles.step}>
                <Text style={T.hero} accessibilityRole="header">
                  Add your student ID
                </Text>
                <Text style={styles.lede}>A clear photo of the front of your card.</Text>

                {idCardImage ? (
                  <View style={styles.preview}>
                    <Image source={{ uri: idCardImage }} style={styles.previewImg} contentFit="cover" transition={200} accessibilityLabel="Your ID photo" />
                    <Animated.View key={idCardImage} entering={ZoomIn.springify().damping(14)} style={styles.stamp}>
                      <Ionicons name="checkmark-circle" size={16} color={C.ink} />
                      <Text style={styles.stampText}>Checked in test mode</Text>
                    </Animated.View>
                  </View>
                ) : (
                  <Tap style={styles.drop} onPress={handlePickImage} accessibilityLabel="Choose a photo of your ID">
                    <Ionicons name="image-outline" size={32} color={C.muted} />
                    <Text style={T.bodyStrong}>Choose a photo</Text>
                    <Text style={T.small}>JPG or PNG</Text>
                  </Tap>
                )}

                <Text style={[T.small, { marginTop: S.md }]}>
                  In this test build any photo passes the check.
                </Text>

                <View style={[styles.cta, { gap: S.sm }]}>
                  {idCardImage && (
                    <Button label="Choose another photo" icon="image-outline" variant="secondary" onPress={handlePickImage} />
                  )}
                  <Button label="Continue" onPress={() => goTo(3)} />
                </View>
              </View>
            )}

            {step === 3 && (
              <View style={styles.step}>
                <Text style={T.hero} accessibilityRole="header">
                  {`You're set, ${fullName.trim().split(' ')[0] || 'rider'}`}
                </Text>
                <Text style={styles.lede}>Each bus shows how far it is from {stopName}.</Text>

                <View pointerEvents="none" style={styles.demo} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                  <BusCard route={previewRoute} selectedPickupId={pickupId} etaMinutes={7} onTrackPress={() => {}} onNotifyToggle={() => {}} />
                </View>

                <View style={styles.points}>
                  <Point icon="navigate-outline" text="Follow any bus live on the map." />
                  <Point icon="notifications-outline" text="Get an alert when it's 500 m away." />
                  <Point icon="call-outline" text="Call the driver from the bus page." />
                </View>

                <Button label="Start riding" onPress={handleComplete} style={styles.cta} />
              </View>
            )}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({
  label,
  icon,
  error,
  ...input
}: TextInputProps & { label: string; icon: keyof typeof Ionicons.glyphMap; error?: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <View>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={[styles.input, focused && styles.inputFocus, !!error && styles.inputError]}>
        <Ionicons name={icon} size={18} color={focused ? C.ink : C.muted} />
        <TextInput
          style={styles.inputText}
          placeholderTextColor={C.faint}
          accessibilityLabel={label}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...input}
        />
      </View>
      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

function Point({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={styles.point}>
      <View style={styles.pointIcon}>
        <Ionicons name={icon} size={18} color={C.accent} />
      </View>
      <Text style={[T.body, { flex: 1 }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.paper },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: S.md,
    height: 52,
  },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  skip: { height: 44, paddingHorizontal: S.sm, justifyContent: 'center' },
  skipText: { fontSize: 16, fontWeight: '500', color: C.muted },
  track: { height: 4, marginHorizontal: S.gutter, backgroundColor: C.card, borderRadius: 2, overflow: 'hidden' },
  fill: { flex: 1, backgroundColor: C.ink, transformOrigin: 'left' },
  scroll: { paddingHorizontal: S.gutter, paddingTop: S.xxl, paddingBottom: 40 },
  step: {},
  lede: { ...T.body, color: C.muted, marginTop: S.sm, marginBottom: S.xxl },
  form: { gap: S.lg, marginBottom: S.xxl },
  fieldLabel: { ...T.label, color: C.ink2, marginBottom: 6 },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.sm,
    height: 56,
    paddingHorizontal: S.lg,
    backgroundColor: C.card,
    borderRadius: R.pill,
    borderWidth: 2,
    borderColor: C.card,
  },
  inputFocus: { borderColor: C.ink, backgroundColor: C.surface },
  inputError: { borderColor: C.ink },
  inputText: { flex: 1, height: '100%', fontSize: 16, color: C.ink },
  error: { fontSize: 14, color: C.ink, fontWeight: '500', marginTop: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: S.sm },
  chip: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: R.pill,
    borderWidth: 1,
    borderColor: C.ruleStrong,
    backgroundColor: C.surface,
    justifyContent: 'center',
  },
  chipOn: { backgroundColor: C.ink, borderColor: C.ink },
  chipText: { fontSize: 15, color: C.ink2 },
  chipTextOn: { color: C.onInk, fontWeight: '600' },
  cta: { marginTop: S.xxl },
  preview: { borderRadius: R.card, overflow: 'hidden', backgroundColor: C.card },
  previewImg: { width: '100%', aspectRatio: 4 / 3 },
  stamp: {
    position: 'absolute',
    left: S.md,
    bottom: S.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.lime,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: R.pill,
  },
  stampText: { fontSize: 14, fontWeight: '600', color: C.ink },
  drop: {
    aspectRatio: 4 / 3,
    borderRadius: R.card,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: C.ruleStrong,
    backgroundColor: C.card,
    alignItems: 'center',
    justifyContent: 'center',
    gap: S.xs,
  },
  demo: { marginBottom: S.lg },
  points: { gap: S.md },
  point: { flexDirection: 'row', alignItems: 'center', gap: S.md },
  pointIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
});
