import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, I18nManager } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { GlassCard } from '@/components/ui/GlassCard';
import { useAppStore } from '@/store/appStore';
import { setStoredLanguage } from '@/utils/storage';
import { Colors } from '@/constants/colors';
import type { Language } from '@/types/durood';
import * as Updates from 'expo-updates';

const LANGUAGES: Array<{ code: Language; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'ur', label: 'اردو' },
  { code: 'sd', label: 'سنڌي' },
];

export function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation();
  const { language, setLanguage } = useAppStore();
  const [expanded, setExpanded] = useState(false);

  React.useLayoutEffect(() => {
    navigation.setOptions({ title: t('settings_title') });
  }, [navigation, t]);

  const handleLanguageChange = async (code: Language) => {
    const wasRtl = language === 'ur' || language === 'sd';
    const willBeRtl = code === 'ur' || code === 'sd';
    const directionChanged = wasRtl !== willBeRtl;

    setLanguage(code);
    await setStoredLanguage(code);
    await i18n.changeLanguage(code);
    setExpanded(false);

    if (directionChanged) {
      // Must force RTL/LTR and reload the JS bundle for direction to apply
      I18nManager.allowRTL(willBeRtl);
      I18nManager.forceRTL(willBeRtl);
      Alert.alert(
        willBeRtl ? 'زبان تبدیل ہو رہی ہے' : 'Language Changing',
        willBeRtl
          ? 'اردو فعال کرنے کے لیے ایپ دوبارہ لوڈ ہو رہی ہے۔'
          : 'Reloading app to apply the new language direction...',
        [{
          text: willBeRtl ? 'ٹھیک ہے' : 'OK',
          onPress: async () => {
            try {
              await Updates.reloadAsync();
            } catch {
              // In Expo Go, reloadAsync may not be available
              Alert.alert('Done', 'Please restart the app to apply direction change.');
            }
          }
        }]
      );
    }
  };

  return (
    <SafeScreen>
      <GlassCard style={styles.section}>
        <TouchableOpacity style={styles.row} onPress={() => setExpanded(!expanded)}>
          <Ionicons name="language" size={22} color={Colors.emerald} />
          <View style={styles.rowContent}>
            <Text style={styles.rowTitle}>{t('settings_language')}</Text>
            <Text style={styles.rowValue}>{LANGUAGES.find((l) => l.code === language)?.label}</Text>
          </View>
          <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={20} color={Colors.slate400} />
        </TouchableOpacity>

        {expanded && LANGUAGES.map((lang) => (
          <TouchableOpacity
            key={lang.code}
            style={[styles.langOption, language === lang.code && styles.langActive]}
            onPress={() => handleLanguageChange(lang.code)}
          >
            <Text style={styles.langText}>{lang.label}</Text>
            {language === lang.code && <Ionicons name="checkmark" size={18} color={Colors.emerald} />}
          </TouchableOpacity>
        ))}
      </GlassCard>

      <GlassCard style={styles.section}>
        <View style={styles.row}>
          <Ionicons name="cloud-offline" size={22} color={Colors.emerald} />
          <View style={styles.rowContent}>
            <Text style={styles.rowTitle}>{t('settings_offline')}</Text>
            <Text style={styles.rowDesc}>{t('settings_offline_desc')}</Text>
          </View>
        </View>
      </GlassCard>

      <GlassCard style={styles.section}>
        <View style={styles.row}>
          <Ionicons name="information-circle" size={22} color={Colors.emerald} />
          <View style={styles.rowContent}>
            <Text style={styles.rowTitle}>{t('settings_about')}</Text>
            <Text style={styles.rowDesc}>{t('org_name')}</Text>
            <Text style={styles.version}>{t('settings_version')}: 1.0.0</Text>
          </View>
        </View>
      </GlassCard>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  rowContent: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  rowValue: {
    fontSize: 13,
    color: Colors.emerald,
    marginTop: 2,
    fontWeight: '600',
  },
  rowDesc: {
    fontSize: 12,
    color: Colors.slate500,
    marginTop: 4,
    lineHeight: 18,
  },
  version: {
    fontSize: 11,
    color: Colors.slate400,
    marginTop: 4,
    fontWeight: '600',
  },
  langOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginTop: 4,
    borderRadius: 10,
  },
  langActive: {
    backgroundColor: 'rgba(5,150,105,0.08)',
  },
  langText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.slate800,
  },
});
