import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile } from '@/types/transit';

const USER_PROFILE_KEY = '@campus_transit_user_profile_v1';
const NOTIFICATION_SETTINGS_KEY = '@campus_transit_notifications_v1';

export const DEFAULT_USER_PROFILE: UserProfile = {
  fullName: 'Alex Vance',
  phone: '+8801712345678',
  department: 'Computer Science & Eng (2023)',
  studentId: '2023-882-019',
  idCardImage: null,
  defaultPickupId: 'stop_city_center',
  isVerified: true,
  onboardingCompleted: false,
};

export const storageService = {
  async getUserProfile(): Promise<UserProfile> {
    try {
      const data = await AsyncStorage.getItem(USER_PROFILE_KEY);
      if (data) {
        return JSON.parse(data);
      }
      return DEFAULT_USER_PROFILE;
    } catch (e) {
      console.warn('Failed to read user profile from storage:', e);
      return DEFAULT_USER_PROFILE;
    }
  },

  async saveUserProfile(profile: UserProfile): Promise<void> {
    try {
      await AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(profile));
    } catch (e) {
      console.error('Failed to save user profile to storage:', e);
    }
  },

  async updatePickupLocation(pickupId: string): Promise<UserProfile> {
    const current = await this.getUserProfile();
    const updated = { ...current, defaultPickupId: pickupId };
    await this.saveUserProfile(updated);
    return updated;
  },

  async setNotificationAlert(busId: string, stopId: string, enabled: boolean): Promise<void> {
    try {
      const key = `${NOTIFICATION_SETTINGS_KEY}_${busId}_${stopId}`;
      if (enabled) {
        await AsyncStorage.setItem(key, 'true');
      } else {
        await AsyncStorage.removeItem(key);
      }
    } catch (e) {
      console.error('Failed to update notification setting:', e);
    }
  },

  async getNotificationAlert(busId: string, stopId: string): Promise<boolean> {
    try {
      const key = `${NOTIFICATION_SETTINGS_KEY}_${busId}_${stopId}`;
      const val = await AsyncStorage.getItem(key);
      return val === 'true';
    } catch (e) {
      return false;
    }
  },
};
