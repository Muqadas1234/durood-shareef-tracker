import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { GlassCard } from '@/components/ui/GlassCard';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { forgotPasswordApi } from '@/api/auth';
import type { RootStackParamList } from '@/navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'ForgotPassword'>;

export function ForgotPasswordScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestReset = async () => {
    if (!email.trim()) {
      Alert.alert(t('error_validation', 'Validation'), t('error_fill_email', 'Please enter your email address.'));
      return;
    }

    setLoading(true);
    try {
      const res = await forgotPasswordApi(email.trim().toLowerCase());

      if (res.success) {
        Alert.alert(
          t('success', 'Reset Code Sent'),
          res.message || t('forgot_success_desc', 'A 6-digit password reset code has been sent to your email.'),
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('ResetPassword', { email: email.trim().toLowerCase() }),
            },
          ]
        );
      } else {
        Alert.alert(t('error', 'Error'), res.error || t('error_failed_forgot', 'Failed to request reset. User email not found.'));
      }
    } catch (err: any) {
      Alert.alert(t('error_network', 'Network Error'), err.message || t('error_network_failed', 'Failed to connect. Please check your connection.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.headerContainer}>
          <View style={styles.iconCircle}>
            <Text style={styles.iconText}>🔑</Text>
          </View>
          <Text style={styles.title}>{t('forgot_title', 'Forgot Password')}</Text>
          <Text style={styles.subtitle}>
            {t('forgot_subtitle', 'Enter your email address and we will send you a 6-digit code to reset your password')}
          </Text>
        </View>

        <GlassCard>
          <Input
            label={t('profile_email', 'Email Address')}
            placeholder={t('placeholder_email', 'name@example.com')}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Button
            title={t('forgot_btn_submit', 'Send Code')}
            onPress={handleRequestReset}
            loading={loading}
            style={styles.actionBtn}
          />
        </GlassCard>

        <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.backButton}>
          <Text style={styles.backText}>{t('forgot_back_to_login', 'Back to Login')}</Text>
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
    paddingHorizontal: 32,
    lineHeight: 20,
    fontWeight: '500',
  },
  actionBtn: {
    width: '100%',
    marginTop: 8,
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
