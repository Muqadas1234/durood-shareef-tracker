import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import * as SplashScreenExpo from 'expo-splash-screen';
import type { RootStackScreenProps } from '@/navigation/types';
import { Colors } from '@/constants/colors';
import { isOnboardingComplete } from '@/utils/storage';
import { useAuthStore } from '@/store/authStore';

SplashScreenExpo.preventAutoHideAsync();

export function SplashScreen({ navigation }: RootStackScreenProps<'Splash'>) {
  const { t } = useTranslation();
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start();

    const navigate = async () => {
      await SplashScreenExpo.hideAsync();
      const complete = await isOnboardingComplete();
      
      // Initialize local auth tokens
      await useAuthStore.getState().initializeAuth();
      const { isAuthenticated, isVerified, user } = useAuthStore.getState();

      setTimeout(() => {
        if (!complete) {
          navigation.replace('LanguageSelection');
        } else if (!isAuthenticated) {
          navigation.replace('MainTabs');
        } else if (!isVerified) {
          navigation.replace('Verify', { email: user?.email || '' });
        } else {
          navigation.replace('MainTabs');
        }
      }, 2000);
    };

    navigate();
  }, [fadeAnim, scaleAnim, navigation]);

  return (
    <LinearGradient colors={[Colors.primaryDark, '#0d5c47', Colors.emerald]} style={styles.container}>
      <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
        <Text style={styles.bismillah}>بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</Text>
        <View style={styles.iconCircle}>
          <Text style={styles.iconText}>ﷺ</Text>
        </View>
        <Text style={styles.title}>{t('app_name')}</Text>
        <Text style={styles.tagline}>{t('splash_tagline')}</Text>
        <Text style={styles.org}>{t('org_name')}</Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    padding: 32,
  },
  bismillah: {
    fontSize: 20,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 32,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    borderWidth: 2,
    borderColor: 'rgba(251,191,36,0.4)',
  },
  iconText: {
    fontSize: 32,
    color: Colors.goldLight,
  },
  title: {
    fontSize: 26,
    fontWeight: '900',
    color: Colors.white,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 8,
    textAlign: 'center',
    fontWeight: '500',
  },
  org: {
    fontSize: 11,
    color: Colors.goldLight,
    marginTop: 24,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});
