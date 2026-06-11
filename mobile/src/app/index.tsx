import React from 'react';
import { StyleSheet, ScrollView, View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMobileDuroodTracker } from '@/hooks/useMobileDuroodTracker';
import { useMobileLanguage } from '@/context/LanguageContext';
import { Colors, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function HomeScreen() {
  const { totalCount, totalSubmissions, loading, error, refreshData } = useMobileDuroodTracker();
  const { t, language, setLanguage, isRtl } = useMobileLanguage();
  const theme = useTheme();

  return (
    <ScrollView style={[styles.scrollView, { backgroundColor: '#fdfaf4' }]} contentContainerStyle={styles.contentContainer}>
      <SafeAreaView style={styles.safeArea}>
        
        {/* Language Selector */}
        <View style={styles.langSelectorContainer}>
          <Text style={styles.langLabel}>Language / زبان:</Text>
          <View style={styles.langButtons}>
            {(['en', 'ur', 'sd'] as const).map((lang) => (
              <Pressable
                key={lang}
                onPress={() => setLanguage(lang)}
                style={[
                  styles.langButton,
                  language === lang && styles.langButtonActive,
                ]}>
                <Text
                  style={[
                    styles.langButtonText,
                    language === lang && styles.langButtonTextActive,
                  ]}>
                  {lang === 'en' ? 'EN' : lang === 'ur' ? 'اردو' : 'سنڌي'}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Hero Section */}
        <View style={styles.heroSection}>
          <Text style={styles.bismillah}>بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</Text>
          
          <Text style={styles.arabicCalligraphy}>
            اَللّٰهُمَّ صَلِّ عَلٰى سَیِّدِنَا مُحَمَّدِنِ النَّبِیِّ الْاُمِّیِّ وَعَلٰى اٰلِهٖ وَاَصْحَابِهٖ وَبَارِكْ وَسَلِّمْ
          </Text>

          <Text style={styles.orgName}>{t('org_name')}</Text>
          <Text style={styles.heroTitle}>{t('home_hero_title')}</Text>
          <Text style={styles.heroSubtitle}>{t('home_hero_subtitle')}</Text>
        </View>

        {/* Counter Card */}
        <View style={styles.counterCard}>
          <Text style={styles.counterTitle}>{t('home_counter_title')}</Text>
          {loading ? (
            <Text style={styles.counterLoading}>0,000,000</Text>
          ) : (
            <Text style={styles.counterValue}>{totalCount.toLocaleString()}</Text>
          )}
          <Text style={styles.counterSub}>
            {t('home_live_sub')}{' '}
            <Text style={styles.counterSubBold}>{totalSubmissions.toLocaleString()}</Text>
          </Text>
        </View>

        {/* Hadith Section */}
        <View style={styles.hadithCard}>
          <Text style={styles.hadithLabel}>Saying of the Prophet ﷺ</Text>
          <Text style={[styles.hadithText, isRtl && styles.urduText]}>
            {t('home_hadith_text')}
          </Text>
        </View>

        {/* Virtues Section */}
        <View style={styles.virtuesSection}>
          <Text style={styles.sectionTitle}>{t('home_virtues_section_title')}</Text>
          
          <View style={styles.virtueItem}>
            <View style={styles.virtueBadge}><Text style={styles.virtueBadgeText}>1</Text></View>
            <Text style={[styles.virtueText, isRtl && styles.urduText]}>{t('home_virtue_1')}</Text>
          </View>

          <View style={styles.virtueItem}>
            <View style={styles.virtueBadge}><Text style={styles.virtueBadgeText}>2</Text></View>
            <Text style={[styles.virtueText, isRtl && styles.urduText]}>{t('home_virtue_2')}</Text>
          </View>

          <View style={styles.virtueItem}>
            <View style={styles.virtueBadge}><Text style={styles.virtueBadgeText}>3</Text></View>
            <Text style={[styles.virtueText, isRtl && styles.urduText]}>{t('home_virtue_3')}</Text>
          </View>
        </View>

        {/* Inspirational Banner */}
        <View style={styles.inspirationBanner}>
          <Text style={[styles.inspirationText, styles.urduText]}>
            {t('home_quote')}
          </Text>
        </View>

      </SafeAreaView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 40,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 20,
  },
  langSelectorContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#05966920',
  },
  langLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#092e20',
  },
  langButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  langButton: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: '#f3f4f6',
  },
  langButtonActive: {
    backgroundColor: '#059669',
  },
  langButtonText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#4b5563',
  },
  langButtonTextActive: {
    color: '#fff',
  },
  heroSection: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  bismillah: {
    fontSize: 16,
    color: '#059669',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  arabicCalligraphy: {
    fontSize: 18,
    color: '#0a3a2f',
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 28,
  },
  orgName: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0a3a2f',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  heroTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#059669',
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  heroSubtitle: {
    fontSize: 13,
    color: '#0a3a2f80',
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 10,
  },
  counterCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#05966915',
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  counterTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#059669',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  counterLoading: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#e2e8f0',
  },
  counterValue: {
    fontSize: 40,
    fontWeight: '900',
    color: '#0a3a2f',
    letterSpacing: -1,
  },
  counterSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 10,
  },
  counterSubBold: {
    fontWeight: 'bold',
    color: '#0a3a2f',
  },
  hadithCard: {
    backgroundColor: '#0596690a',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#05966915',
    gap: 8,
  },
  hadithLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#059669',
    textTransform: 'uppercase',
  },
  hadithText: {
    fontSize: 13,
    color: '#0a3a2f',
    fontStyle: 'italic',
    lineHeight: 20,
  },
  urduText: {
    textAlign: 'right',
    fontSize: 14,
    lineHeight: 22,
  },
  virtuesSection: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0a3a2f',
    marginBottom: 4,
  },
  virtueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#05966910',
    gap: 12,
  },
  virtueBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#05966915',
    alignItems: 'center',
    justifyContent: 'center',
  },
  virtueBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#059669',
  },
  virtueText: {
    fontSize: 13,
    color: '#0a3a2f',
    fontWeight: '600',
    flex: 1,
  },
  inspirationBanner: {
    borderTopWidth: 1,
    borderTopColor: '#05966915',
    paddingTop: 16,
    alignItems: 'center',
  },
  inspirationText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0a3a2f',
    textAlign: 'center',
    lineHeight: 22,
  },
});
