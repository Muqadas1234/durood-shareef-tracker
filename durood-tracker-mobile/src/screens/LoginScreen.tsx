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
import { loginApi } from '@/api/auth';
import { useAuthStore } from '@/store/authStore';
import type { RootStackParamList } from '@/navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Login'>;

export function LoginScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const loginSession = useAuthStore((s) => s.loginSession);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert(t('error_validation', 'Validation'), t('error_fill_fields', 'Please fill in all fields.'));
      return;
    }

    setLoading(true);
    try {
      const res = await loginApi(email.trim().toLowerCase(), password);

      if (res.success && res.token && res.user) {
        const isVerified = res.user.isVerified !== false;
        await loginSession(res.token, res.user, isVerified);
        
        if (!isVerified) {
          navigation.replace('Verify', { email: res.user.email });
        } else {
          navigation.replace('MainTabs');
        }
      } else {
        Alert.alert(t('error_auth', 'Authentication Failed'), res.error || t('error_invalid_credentials', 'Invalid email or password.'));
      }
    } catch (err: any) {
      if (err.message && err.message.toLowerCase().includes('verify')) {
        Alert.alert(
          t('verify_required', 'Verification Required'),
          err.message,
          [
            { text: t('cancel', 'Cancel'), style: 'cancel' },
            { text: t('verify_now', 'Verify Now'), onPress: () => navigation.replace('Verify', { email: email.trim().toLowerCase() }) }
          ]
        );
      } else if (err.message && err.message.toLowerCase().includes('pending admin approval')) {
        Alert.alert(
          t('approval_pending', 'Pending Approval'),
          err.message
        );
      } else {
        Alert.alert(t('error_network', 'Login Failed'), err.message || t('error_failed_to_login', 'Failed to log in. Please check your connection.'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.headerContainer}>
          <View style={styles.iconCircle}>
            <Text style={styles.iconText}>ﷺ</Text>
          </View>
          <Text style={styles.title}>{t('login_welcome_title', 'Assalamu Alaikum')}</Text>
          <Text style={styles.subtitle}>{t('login_welcome_sub', 'Please sign in to continue tracking your Durood')}</Text>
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

          <Input
            label={t('profile_password', 'Password')}
            placeholder={t('placeholder_password', '••••••••')}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />

          <TouchableOpacity
            style={styles.forgotButton}
            onPress={() => navigation.navigate('ForgotPassword')}
          >
            <Text style={styles.forgotText}>{t('login_forgot_link', 'Forgot Password?')}</Text>
          </TouchableOpacity>

          <Button
            title={t('login_btn_submit', 'Log In')}
            onPress={handleLogin}
            loading={loading}
            style={styles.actionBtn}
          />
        </GlassCard>

        <View style={styles.registerContainer}>
          <Text style={styles.registerText}>{t('login_no_account', "Don't have an account?")} </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
            <Text style={styles.registerLink}>{t('login_register_link', 'Sign Up')}</Text>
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
    color: Colors.emerald,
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
  forgotButton: {
    alignSelf: 'flex-end',
    marginBottom: 20,
    marginTop: -4,
  },
  forgotText: {
    fontSize: 13,
    color: Colors.emerald,
    fontWeight: '700',
  },
  actionBtn: {
    width: '100%',
  },
  registerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },
  registerText: {
    fontSize: 13,
    color: Colors.slate500,
    fontWeight: '500',
  },
  registerLink: {
    fontSize: 13,
    color: Colors.emerald,
    fontWeight: '800',
  },
});
