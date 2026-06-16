import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { GlassCard } from '@/components/ui/GlassCard';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { verifyEmailApi, resendCodeApi } from '@/api/auth';
import { useAuthStore } from '@/store/authStore';
import type { RootStackParamList } from '@/navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Verify'>;
type RouteProps = RouteProp<RootStackParamList, 'Verify'>;

export function VerifyScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();

  const logoutSession = useAuthStore((s) => s.logoutSession);

  const emailParam = route.params?.email || '';
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Resend timer states
  const [cooldown, setCooldown] = useState(0);
  const [resendLoading, setResendLoading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Run cooldown countdown timer
  useEffect(() => {
    if (cooldown > 0) {
      timerRef.current = setTimeout(() => {
        setCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [cooldown]);

  const handleVerify = async () => {
    if (code.trim().length !== 6) {
      Alert.alert(t('error_validation', 'Validation'), t('error_code_length', 'Please enter the 6-digit verification code.'));
      return;
    }

    setLoading(true);
    try {
      const res = await verifyEmailApi(emailParam, code.trim());

      if (res.success) {
        // Clear any incomplete session state
        await logoutSession();
        
        Alert.alert(
          t('verify_success_title', 'Verified'),
          res.message || t('verify_success_desc', 'Your email has been successfully verified! Please log in to your account.'),
          [
            {
              text: 'OK',
              onPress: () => navigation.replace('Login'),
            },
          ]
        );
      } else {
        Alert.alert(t('verify_failed', 'Verification Failed'), res.error || t('error_invalid_code', 'Invalid code. Please try again.'));
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : t('error_failed_to_verify', 'Failed to verify account. Please check your connection.');
      Alert.alert(t('error_network', 'Network Error'), errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || resendLoading) return;

    setResendLoading(true);
    try {
      const res = await resendCodeApi(emailParam);

      if (res.success) {
        Alert.alert(t('success', 'Success'), res.message || t('verify_code_resent', 'A new verification code has been sent.'));
        setCooldown(60); // 60s cooldown
      } else {
        if (res.error?.includes('cooldown')) {
          // Sync cooldown seconds if server returns a dynamic timer
          const matchedSeconds = parseInt(res.error.match(/\d+/)?.[0] || '60', 10);
          setCooldown(matchedSeconds);
        }
        Alert.alert(t('error', 'Error'), res.error || t('error_failed_resend', 'Failed to resend code.'));
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : t('error_failed_resend', 'Failed to resend code.');
      Alert.alert(t('error_network', 'Network Error'), errorMsg);
    } finally {
      setResendLoading(false);
    }
  };

  const handleLogout = async () => {
    await logoutSession();
    navigation.replace('Login');
  };

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.headerContainer}>
          <View style={styles.iconCircle}>
            <Text style={styles.iconText}>🔐</Text>
          </View>
          <Text style={styles.title}>{t('verify_title', 'Verify Email')}</Text>
          <Text style={styles.subtitle}>
            {t('verify_subtitle', 'We have sent a 6-digit verification code to')}{'\n'}
            <Text style={styles.emailText}>{emailParam}</Text>
          </Text>
        </View>

        <GlassCard>
          <Input
            label={t('verify_field_code', '6-Digit Code')}
            placeholder="e.g. 123456"
            value={code}
            onChangeText={(val) => setCode(val.replace(/\D/g, ''))}
            keyboardType="number-pad"
            maxLength={6}
            style={styles.codeInput}
          />

          <Button
            title={t('verify_btn_submit', 'Verify Account')}
            onPress={handleVerify}
            loading={loading}
            disabled={code.length !== 6}
            style={styles.actionBtn}
          />

          <View style={styles.resendContainer}>
            <Text style={styles.resendLabel}>{t('verify_no_code', "Didn't receive the code?")}</Text>
            <TouchableOpacity
              onPress={handleResend}
              disabled={cooldown > 0 || resendLoading}
              style={[styles.resendBtn, cooldown > 0 && styles.resendBtnDisabled]}
            >
              <Text style={cooldown > 0 ? styles.resendTextDisabled : styles.resendText}>
                {cooldown > 0 ? `${t('verify_resend_btn', 'Resend Code')} (${cooldown}s)` : t('verify_resend_btn', 'Resend Code')}
              </Text>
            </TouchableOpacity>
          </View>
        </GlassCard>

        <TouchableOpacity onPress={handleLogout} style={styles.backButton}>
          <Text style={styles.backText}>{t('verify_back_to_login', 'Log In with another account')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    paddingBottom: 40,
    justifyContent: 'center',
    flexGrow: 1,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 28,
    marginTop: 20,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(5,150,105,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(5,150,105,0.15)',
  },
  iconText: {
    fontSize: 26,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.primaryDark,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: Colors.slate500,
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 24,
    lineHeight: 20,
    fontWeight: '500',
  },
  emailText: {
    color: Colors.primaryDark,
    fontWeight: '700',
  },
  codeInput: {
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 8,
  },
  actionBtn: {
    width: '100%',
    marginTop: 8,
  },
  resendContainer: {
    alignItems: 'center',
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(5,150,105,0.05)',
  },
  resendLabel: {
    fontSize: 12,
    color: Colors.slate400,
    fontWeight: '600',
  },
  resendBtn: {
    marginTop: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(5,150,105,0.15)',
    backgroundColor: Colors.white,
  },
  resendBtnDisabled: {
    backgroundColor: 'rgba(5,150,105,0.02)',
    borderColor: 'rgba(5,150,105,0.05)',
  },
  resendText: {
    fontSize: 13,
    color: Colors.emerald,
    fontWeight: '800',
  },
  resendTextDisabled: {
    fontSize: 13,
    color: Colors.slate400,
    fontWeight: '600',
  },
  backButton: {
    alignSelf: 'center',
    marginTop: 28,
  },
  backText: {
    fontSize: 13,
    color: Colors.slate500,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});
