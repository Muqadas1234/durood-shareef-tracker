import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '@/constants/config';

export interface UserProfile {
  userId: string;
  email: string;
  name: string;
  country: string;
  city: string;
  isAdmin: boolean;
}

interface AuthState {
  token: string | null;
  user: UserProfile | null;
  isAuthenticated: boolean;
  isVerified: boolean;
  isLoading: boolean;
  initializeAuth: () => Promise<void>;
  loginSession: (token: string, user: UserProfile, isVerified: boolean) => Promise<void>;
  updateUserSession: (updates: Partial<UserProfile>) => Promise<void>;
  verifySession: () => Promise<void>;
  logoutSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  token: null,
  user: null,
  isAuthenticated: false,
  isVerified: false,
  isLoading: true,

  initializeAuth: async () => {
    try {
      const [token, userRaw, isVerifiedRaw] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.token),
        AsyncStorage.getItem('durood_tracker_user'),
        AsyncStorage.getItem(STORAGE_KEYS.isVerified),
      ]);

      const user = userRaw ? JSON.parse(userRaw) : null;
      const isVerified = isVerifiedRaw === 'true';

      set({
        token,
        user,
        isAuthenticated: !!token,
        isVerified,
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  loginSession: async (token, userRaw: any, isVerified) => {
    // Safely map keys from Next.js response to prevent AsyncStorage undefined value crashes
    const user: UserProfile = {
      userId: userRaw.id || userRaw.userId || '',
      email: userRaw.email || '',
      name: userRaw.fullName || userRaw.name || '',
      country: userRaw.country || '',
      city: userRaw.city || '',
      isAdmin: !!(userRaw.isAdmin || userRaw.is_admin),
    };

    await Promise.all([
      AsyncStorage.setItem(STORAGE_KEYS.token, token),
      AsyncStorage.setItem('durood_tracker_user', JSON.stringify(user)),
      AsyncStorage.setItem(STORAGE_KEYS.isVerified, isVerified ? 'true' : 'false'),
      // Sync default profiles keys as well
      AsyncStorage.setItem(STORAGE_KEYS.name, user.name),
      AsyncStorage.setItem(STORAGE_KEYS.country, user.country),
      AsyncStorage.setItem(STORAGE_KEYS.city, user.city),
    ]);

    set({
      token,
      user,
      isAuthenticated: true,
      isVerified,
    });
  },

  updateUserSession: async (updates) => {
    const currentUser = get().user;
    if (!currentUser) return;
    const updatedUser = { ...currentUser, ...updates };

    await Promise.all([
      AsyncStorage.setItem('durood_tracker_user', JSON.stringify(updatedUser)),
      updates.name ? AsyncStorage.setItem(STORAGE_KEYS.name, updates.name) : Promise.resolve(),
      updates.country ? AsyncStorage.setItem(STORAGE_KEYS.country, updates.country) : Promise.resolve(),
      updates.city ? AsyncStorage.setItem(STORAGE_KEYS.city, updates.city) : Promise.resolve(),
    ]);

    set({ user: updatedUser });
  },

  verifySession: async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.isVerified, 'true');
    set({ isVerified: true });
  },

  logoutSession: async () => {
    await Promise.all([
      AsyncStorage.removeItem(STORAGE_KEYS.token),
      AsyncStorage.removeItem('durood_tracker_user'),
      AsyncStorage.removeItem(STORAGE_KEYS.isVerified),
    ]);

    set({
      token: null,
      user: null,
      isAuthenticated: false,
      isVerified: false,
    });
  },
}));
