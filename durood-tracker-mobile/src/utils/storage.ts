import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '@/constants/config';
import type { DashboardResponse, Language } from '@/types/durood';

export async function getStoredLanguage(): Promise<Language | null> {
  const lang = await AsyncStorage.getItem(STORAGE_KEYS.language);
  if (lang === 'en' || lang === 'ur' || lang === 'sd') return lang;
  return null;
}

export async function setStoredLanguage(lang: Language): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.language, lang);
}

export async function getUserProfile(): Promise<{ name: string; country: string; city: string }> {
  const [name, country, city] = await Promise.all([
    AsyncStorage.getItem(STORAGE_KEYS.name),
    AsyncStorage.getItem(STORAGE_KEYS.country),
    AsyncStorage.getItem(STORAGE_KEYS.city),
  ]);
  return { name: name || '', country: country || '', city: city || '' };
}

export async function saveUserProfile(name: string, country: string, city: string): Promise<void> {
  await Promise.all([
    AsyncStorage.setItem(STORAGE_KEYS.name, name),
    AsyncStorage.setItem(STORAGE_KEYS.country, country),
    AsyncStorage.setItem(STORAGE_KEYS.city, city),
  ]);
}

export async function isOnboardingComplete(): Promise<boolean> {
  const value = await AsyncStorage.getItem(STORAGE_KEYS.onboardingComplete);
  return value === 'true';
}

export async function setOnboardingComplete(): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.onboardingComplete, 'true');
}

export async function cacheDashboard(data: DashboardResponse): Promise<void> {
  await AsyncStorage.setItem('durood_dashboard_cache', JSON.stringify({ data, cachedAt: Date.now() }));
}

export async function getCachedDashboard(): Promise<DashboardResponse | null> {
  const raw = await AsyncStorage.getItem('durood_dashboard_cache');
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed.data as DashboardResponse;
  } catch {
    return null;
  }
}
