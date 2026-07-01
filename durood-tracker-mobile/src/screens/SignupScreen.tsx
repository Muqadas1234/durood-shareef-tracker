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
import { signupApi } from '@/api/auth';
import type { RootStackParamList } from '@/navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Signup'>;

export function SignupScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();

  // Profile fields (matching web app)
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!fullName.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      Alert.alert(t('error_validation', 'Validation'), t('error_fill_fields', 'Please fill in all fields.'));
      return;
    }

    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSymbol = /[^a-zA-Z\d]/.test(password);

    if (password.length < 6 || !hasLetter || !hasNumber || !hasSymbol) {
      Alert.alert(
        t('error_validation', 'Validation'),
        t('error_password_complexity', 'Password must be at least 6 characters and contain letters, numbers, and symbols.')
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert(t('error_validation', 'Validation'), t('error_password_mismatch', 'Passwords do not match.'));
      return;
    }

    setLoading(true);
    try {
      const res = await signupApi(
        email.trim().toLowerCase(),
        password,
        fullName.trim(),
        undefined,
        undefined,
        false
      );

      if (res.success) {
        Alert.alert(
          t('signup_success_title', 'Account Created'),
          res.message || t('signup_success_desc', 'Registration successful! Verification code sent to email.'),
          [
            {
              text: 'OK',
              onPress: () => navigation.replace('Verify', { email: email.trim().toLowerCase() }),
            },
          ]
        );
      } else {
        Alert.alert(t('signup_failed', 'Registration Failed'), res.error || t('error_generic', 'An error occurred.'));
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : t('error_generic_network', 'Failed to register. Please check your connection.');
      Alert.alert(t('error_network', 'Network Error'), errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.headerContainer}>
          <Text style={styles.title}>{t('signup_title', 'Create Account')}</Text>
          <Text style={styles.subtitle}>{t('signup_subtitle', 'Join the Anjuman Ghulaman-e-Qalandar community today')}</Text>
        </View>

        <GlassCard>
          <Input
            label={t('profile_name', 'Full Name *')}
            placeholder={t('placeholder_name', 'e.g. Muhammad Ali')}
            value={fullName}
            onChangeText={setFullName}
            autoCapitalize="words"
          />

          <Input
            label={t('profile_email', 'Email Address *')}
            placeholder={t('placeholder_email', 'name@example.com')}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Input
            label={t('profile_password', 'Password *')}
            placeholder={t('placeholder_password', '••••••••')}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Input
            label={t('profile_confirm_password', 'Confirm Password *')}
            placeholder={t('placeholder_password', '••••••••')}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Button
            title={t('signup_btn_submit', 'Register')}
            onPress={handleSignup}
            loading={loading}
            style={styles.actionBtn}
          />
        </GlassCard>

        <View style={styles.loginContainer}>
          <Text style={styles.loginText}>{t('signup_already_account', 'Already have an account?')} </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginLink}>{t('signup_login_link', 'Log In')}</Text>
          </TouchableOpacity>
        </View>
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
    marginBottom: 20,
    marginTop: 10,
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
    marginTop: 6,
    textAlign: 'center',
    paddingHorizontal: 32,
    lineHeight: 18,
    fontWeight: '500',
  },
  actionBtn: {
    width: '100%',
    marginTop: 10,
  },
  loginContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },
  loginText: {
    fontSize: 13,
    color: Colors.slate500,
    fontWeight: '500',
  },
  loginLink: {
    fontSize: 13,
    color: Colors.emerald,
    fontWeight: '800',
  },
});
