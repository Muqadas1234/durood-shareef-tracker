import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, I18nManager } from 'react-native';
import * as Updates from 'expo-updates';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackScreenProps } from '@/navigation/types';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { Colors } from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import { setStoredLanguage, setOnboardingComplete } from '@/utils/storage';
import { useLanguage } from '@/context/LanguageContext';
import type { Language } from '@/types/durood';

const LANGUAGES: Array<{ code: Language; label: string; native: string }> = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'ur', label: 'Urdu', native: 'اردو' },
  { code: 'sd', label: 'Sindhi', native: 'سنڌي' },
];

export function LanguageSelectionScreen({ navigation }: RootStackScreenProps<'LanguageSelection'>) {
  const { t, i18n } = useTranslation();
  const setLanguage = useAppStore((s) => s.setLanguage);
  const { setLanguage: setContextLanguage } = useLanguage();
  const [selected, setSelected] = useState<Language>('en');

  const handleContinue = async () => {
    const willBeRtl = selected === 'ur' || selected === 'sd';

    await setStoredLanguage(selected);
    await setOnboardingComplete();
    setLanguage(selected);
    setContextLanguage(selected);
    await i18n.changeLanguage(selected);

    if (willBeRtl) {
      I18nManager.allowRTL(willBeRtl);
      I18nManager.forceRTL(willBeRtl);
      try {
        await Updates.reloadAsync();
      } catch {
        navigation.replace('Login');
      }
    } else {
      navigation.replace('Login');
    }
  };

  return (
    <SafeScreen scrollable={false} style={styles.container}>
      <View style={styles.inner}>
        <Text style={styles.bismillah}>بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</Text>
        <Text style={styles.title}>{t('select_language')}</Text>
        <Text style={styles.subtitle}>{t('select_language_sub')}</Text>

        <View style={styles.list}>
          {LANGUAGES.map((lang) => (
            <TouchableOpacity key={lang.code} onPress={() => setSelected(lang.code)} activeOpacity={0.8}>
              <GlassCard style={[styles.langCard, selected === lang.code && styles.langCardActive]}>
                <View style={styles.langRow}>
                  <View>
                    <Text style={styles.langLabel}>{lang.label}</Text>
                    <Text style={styles.langNative}>{lang.native}</Text>
                  </View>
                  {selected === lang.code && (
                    <Ionicons name="checkmark-circle" size={24} color={Colors.emerald} />
                  )}
                </View>
              </GlassCard>
            </TouchableOpacity>
          ))}
        </View>

        <Button title={t('continue')} onPress={handleContinue} style={styles.button} />
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  inner: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  bismillah: {
    fontSize: 18,
    color: Colors.emerald,
    textAlign: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.primaryDark,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: Colors.slate500,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 32,
    fontWeight: '500',
  },
  list: {
    gap: 12,
    marginBottom: 32,
  },
  langCard: {
    padding: 18,
  },
  langCardActive: {
    borderColor: Colors.emerald,
    borderWidth: 2,
  },
  langRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  langLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.primaryDark,
  },
  langNative: {
    fontSize: 14,
    color: Colors.emerald,
    marginTop: 2,
    fontWeight: '600',
  },
  button: {
    marginTop: 'auto',
  },
});
