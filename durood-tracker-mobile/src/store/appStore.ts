import { create } from 'zustand';
import type { Language } from '@/types/durood';

interface AppState {
  language: Language;
  isRtl: boolean;
  onboardingComplete: boolean;
  setLanguage: (lang: Language) => void;
  setOnboardingComplete: (value: boolean) => void;
}

export const useAppStore = create<AppState>()((set) => ({
  language: 'en',
  isRtl: false,
  onboardingComplete: false,
  setLanguage: (lang) => set({ language: lang, isRtl: lang === 'ur' || lang === 'sd' }),
  setOnboardingComplete: (value) => set({ onboardingComplete: value }),
}));
