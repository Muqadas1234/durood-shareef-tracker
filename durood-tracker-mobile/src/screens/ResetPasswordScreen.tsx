import React, { useState } from 'react';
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
import { resetPasswordApi } from '@/api/auth';
import type { RootStackParamList } from '@/navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'ResetPassword'>;
type RouteProps = RouteProp<RootStackParamList, 'ResetPassword'>;

export function ResetPasswordScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();

  const emailParam = route.params?.email || '';
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleResetPassword = async () => {
    if (!code.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      Alert.alert(t('error_validation', 'Validation'), t('error_fill_fields', 'Please fill in all fields.'));
      return;
    }

    if (code.trim().length !== 6) {
      Alert.alert(t('error_validation', 'Validation'), t('error_code_length', 'Reset code must be 6 digits.'));
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert(t('error_validation', 'Validation'), t('error_password_length', 'New password must be at least 6 characters.'));
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert(t('error_validation', 'Validation'), t('error_password_mismatch', 'Passwords do not match.'));
      return;
    }

    setLoading(true);
    try {
      const res = await resetPasswordApi(emailParam, code.trim(), newPassword);

      if (res.success) {
        Alert.alert(
          t('success', 'Password Reset Successful'),
          res.message || t('reset_success_desc', 'Your password has been reset successfully. Please log in.'),
          [
            {
              text: 'OK',
              onPress: () => navigation.replace('Login'),
            },
          ]
        );
      } else {
        Alert.alert(t('error', 'Error'), res.error || t('error_reset_failed', 'Failed to reset password. Please check your reset code.'));
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : t('error_network_failed', 'Failed to connect. Please check your connection.');
      Alert.alert(t('error_network', 'Network Error'), errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.headerContainer}>
          <View style={styles.iconCircle}>
            <Text style={styles.iconText}>🔒</Text>
          </View>
          <Text style={styles.title}>{t('reset_title', 'Reset Password')}</Text>
          <Text style={styles.subtitle}>
            {t('reset_subtitle', 'Enter the 6-digit reset code sent to your email and select a new password')}
          </Text>
        </View>

        <GlassCard>
          <Input
            label={t('profile_email', 'Email Address')}
            value={emailParam}
            editable={false}
            style={styles.disabledInput}
          />

          <Input
            label={t('reset_field_code', '6-Digit Reset Code')}
            placeholder="e.g. 123456"
            value={code}
            onChangeText={(val) => setCode(val.replace(/\D/g, ''))}
            keyboardType="number-pad"
            maxLength={6}
          />

          <Input
            label={t('reset_field_new_password', 'New Password (Min 6 chars)')}
            placeholder={t('placeholder_password', '••••••••')}
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Input
            label={t('reset_field_confirm_password', 'Confirm New Password')}
            placeholder={t('placeholder_password', '••••••••')}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Button
            title={t('reset_btn_submit', 'Reset Password')}
            onPress={handleResetPassword}
            loading={loading}
            style={styles.actionBtn}
          />
        </GlassCard>

        <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.backButton}>
          <Text style={styles.backText}>{t('reset_back_to_login', 'Back to Login')}</Text>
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
  disabledInput: {
    opacity: 0.6,
    backgroundColor: 'rgba(0,0,0,0.03)',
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
