import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, Modal, TouchableWithoutFeedback, KeyboardAvoidingView, Platform, I18nManager } from 'react-native';
import * as Updates from 'expo-updates';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { useAuthStore } from '@/store/authStore';
import { useAppStore } from '@/store/appStore';
import { useLanguage } from '@/context/LanguageContext';
import { setStoredLanguage } from '@/utils/storage';
import { Colors } from '@/constants/colors';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { updateProfileApi, changePasswordApi } from '@/api/auth';
import type { RootStackParamList } from '@/navigation/types';
import type { Language } from '@/types/durood';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const LANGUAGES: Array<{ code: Language; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'ur', label: 'اردو' },
  { code: 'sd', label: 'سنڌي' },
];

export function ProfileScreen() {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<Nav>();
  
  const user = useAuthStore((s) => s.user);
  const logoutSession = useAuthStore((s) => s.logoutSession);
  const updateUserSession = useAuthStore((s) => s.updateUserSession);
  const { language, setLanguage } = useAppStore();
  const { setLanguage: setContextLanguage } = useLanguage();
  
  // Modal states
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [langExpanded, setLangExpanded] = useState(false);

  // Profile fields
  const [fullName, setFullName] = useState(user?.name || '');
  const [profileLoading, setProfileLoading] = useState(false);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  useEffect(() => {
    if (user?.name) {
      setFullName(user.name);
    }
  }, [user]);

  const handleUpdateProfile = async () => {
    if (!fullName.trim()) {
      Alert.alert(t('error', 'Error'), t('name_required', 'Full name is required.'));
      return;
    }
    
    setProfileLoading(true);
    try {
      const res = await updateProfileApi(fullName.trim());
      if (res.success) {
        await updateUserSession({ name: fullName.trim() });
        Alert.alert(t('success', 'Success'), t('profile_updated_success', 'Profile name updated successfully!'));
        setProfileModalVisible(false); // close modal after success
      } else {
        Alert.alert(t('error', 'Error'), res.error || t('profile_update_failed', 'Failed to update profile name.'));
      }
    } catch (err: any) {
      Alert.alert(t('error', 'Error'), err.message || t('profile_update_failed', 'Failed to update profile name.'));
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword) {
      Alert.alert(t('error', 'Error'), t('password_fields_required', 'Please fill in both current and new password.'));
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert(t('error', 'Error'), t('password_too_short', 'New password must be at least 6 characters long.'));
      return;
    }

    setPasswordLoading(true);
    try {
      const res = await changePasswordApi(currentPassword, newPassword);
      if (res.success) {
        Alert.alert(t('success', 'Success'), t('password_updated_success', 'Password updated successfully!'));
        setCurrentPassword('');
        setNewPassword('');
        setPasswordModalVisible(false); // close modal after success
      } else {
        Alert.alert(t('error', 'Error'), res.error || t('password_update_failed', 'Failed to update password.'));
      }
    } catch (err: any) {
      Alert.alert(t('error', 'Error'), err.message || t('password_update_failed', 'Failed to update password.'));
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      t('profile_logout_confirm_title', 'Sign Out'),
      t('profile_logout_confirm_desc', 'Are you sure you want to sign out of your account?'),
      [
        { text: t('cancel', 'Cancel'), style: 'cancel' },
        {
          text: t('profile_logout', 'Sign Out'),
          style: 'destructive',
          onPress: async () => {
            await logoutSession();
            navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
          },
        },
      ]
    );
  };

  const handleLanguageChange = async (code: Language) => {
    const wasRtl = language === 'ur' || language === 'sd';
    const willBeRtl = code === 'ur' || code === 'sd';
    const directionChanged = wasRtl !== willBeRtl;

    setLanguage(code);
    setContextLanguage(code);
    await setStoredLanguage(code);
    await i18n.changeLanguage(code);
    setLangExpanded(false);

    if (directionChanged) {
      I18nManager.allowRTL(willBeRtl);
      I18nManager.forceRTL(willBeRtl);
      Alert.alert(
        willBeRtl ? 'زبان تبدیل ہو رہی ہے' : 'Language Changing',
        willBeRtl
          ? 'اردو/سندھی فعال کرنے کے لیے ایپ دوبارہ لوڈ ہو رہی ہے۔'
          : 'Reloading app to apply the new language direction...',
        [{
          text: willBeRtl ? 'ٹھیک ہے' : 'OK',
          onPress: async () => {
            try {
              await Updates.reloadAsync();
            } catch {
              Alert.alert('Done', 'Please restart the app to apply direction change.');
            }
          }
        }]
      );
    }
  };

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Profile Header Avatar */}
        <View style={styles.headerContainer}>
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarLargeText}>{user?.name?.charAt(0).toUpperCase() || 'U'}</Text>
          </View>
          <Text style={styles.userName}>{user?.name || 'Guest'}</Text>
          <Text style={styles.userEmail}>{user?.email || 'No email'}</Text>
        </View>

        {/* Grouped Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>{t('app_settings', 'ACCOUNT SETTINGS')}</Text>
          <View style={styles.groupContainer}>
            
            {/* 1. Edit Name Collapsible Row */}
            <TouchableOpacity 
              style={styles.row} 
              onPress={() => setProfileModalVisible(true)}
              activeOpacity={0.7}
            >
              <View style={[styles.iconBox, { backgroundColor: '#3b82f6' }]}>
                <Ionicons name="person" size={18} color={Colors.white} />
              </View>
              <Text style={styles.rowLabel}>{t('profile_edit_name', 'Edit Profile Name')}</Text>
              <Ionicons name="chevron-forward" size={20} color={Colors.slate300} />
            </TouchableOpacity>

            <View style={styles.divider} />

            {/* About Us Row */}
            <TouchableOpacity 
              style={styles.row} 
              onPress={() => navigation.navigate('About')}
              activeOpacity={0.7}
            >
              <View style={[styles.iconBox, { backgroundColor: Colors.emeraldDark }]}>
                <Ionicons name="information-circle" size={18} color={Colors.white} />
              </View>
              <Text style={styles.rowLabel}>{t('nav_about', 'About')}</Text>
              <Ionicons name="chevron-forward" size={20} color={Colors.slate300} />
            </TouchableOpacity>

            <View style={styles.divider} />

            {/* 2. Change Password Collapsible Row */}
            <TouchableOpacity 
              style={styles.row} 
              onPress={() => setPasswordModalVisible(true)}
              activeOpacity={0.7}
            >
              <View style={[styles.iconBox, { backgroundColor: '#f59e0b' }]}>
                <Ionicons name="key" size={18} color={Colors.white} />
              </View>
              <Text style={styles.rowLabel}>{t('change_password', 'Change Password')}</Text>
              <Ionicons name="chevron-forward" size={20} color={Colors.slate300} />
            </TouchableOpacity>

            <View style={styles.divider} />

            {/* 3. Language Selector Row */}
            <TouchableOpacity 
              style={styles.row} 
              onPress={() => setLangExpanded(!langExpanded)}
              activeOpacity={0.7}
            >
              <View style={[styles.iconBox, { backgroundColor: Colors.emerald }]}>
                <Ionicons name="language" size={18} color={Colors.white} />
              </View>
              <Text style={styles.rowLabel}>{t('language', 'Language')}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={styles.rowValue}>{LANGUAGES.find((l) => l.code === language)?.label}</Text>
                <Ionicons name={langExpanded ? "chevron-up" : "chevron-forward"} size={20} color={Colors.slate300} />
              </View>
            </TouchableOpacity>

            {/* Language Options */}
            {langExpanded && (
              <View style={styles.langExpandContainer}>
                {LANGUAGES.map((lang, index) => (
                  <TouchableOpacity
                    key={lang.code}
                    style={[styles.langOption, index < LANGUAGES.length - 1 && styles.langOptionDivider]}
                    onPress={() => handleLanguageChange(lang.code)}
                  >
                    <Text style={[styles.langText, language === lang.code && styles.langTextActive]}>
                      {lang.label}
                    </Text>
                    {language === lang.code && <Ionicons name="checkmark" size={20} color={Colors.emerald} />}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* Admin Tools */}
        {user?.isAdmin && (
          <View style={styles.section}>
            <Text style={styles.sectionHeader}>ADMINISTRATION</Text>
            <View style={styles.groupContainer}>
              <TouchableOpacity 
                style={styles.row} 
                onPress={() => navigation.navigate('AdminUsers')}
              >
                <View style={[styles.iconBox, { backgroundColor: '#0284c7' }]}>
                  <Ionicons name="people" size={18} color={Colors.white} />
                </View>
                <Text style={styles.rowLabel}>Manage Users</Text>
                <Ionicons name="chevron-forward" size={20} color={Colors.slate300} />
              </TouchableOpacity>

              <View style={styles.divider} />

              <TouchableOpacity 
                style={styles.row} 
                onPress={() => navigation.navigate('AdminData')}
              >
                <View style={[styles.iconBox, { backgroundColor: '#8b5cf6' }]}>
                  <Ionicons name="shield-checkmark" size={18} color={Colors.white} />
                </View>
                <Text style={styles.rowLabel}>Manage Data & Events</Text>
                <Ionicons name="chevron-forward" size={20} color={Colors.slate300} />
              </TouchableOpacity>

              <View style={styles.divider} />

              <TouchableOpacity 
                style={styles.row} 
                onPress={() => navigation.navigate('AdminGallery')}
              >
                <View style={[styles.iconBox, { backgroundColor: Colors.emerald }]}>
                  <Ionicons name="images" size={18} color={Colors.white} />
                </View>
                <Text style={styles.rowLabel}>Manage Photo Gallery</Text>
                <Ionicons name="chevron-forward" size={20} color={Colors.slate300} />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Logout */}
        <View style={styles.section}>
          <View style={styles.groupContainer}>
            <TouchableOpacity style={styles.row} onPress={handleLogout}>
              <Text style={styles.logoutText}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footerContainer}>
          <Text style={styles.footerText}>Anjuman Ghulaman-e-Qalandar</Text>
          <Text style={styles.versionText}>Version 1.0.0</Text>
        </View>

      </ScrollView>

      {/* Edit Profile Name Modal */}
      <Modal
        visible={profileModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setProfileModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setProfileModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.modalCard}
              >
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{t('profile_edit_name', 'Edit Profile Name')}</Text>
                  <TouchableOpacity onPress={() => setProfileModalVisible(false)} style={styles.closeBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <Ionicons name="close" size={24} color={Colors.slate500} />
                  </TouchableOpacity>
                </View>

                <View style={styles.modalBody}>
                  <Input
                    label={t('profile_full_name', 'Full Name')}
                    placeholder={t('placeholder_name', 'Enter your name')}
                    value={fullName}
                    onChangeText={setFullName}
                  />
                  <Button
                    title={t('save_changes', 'Save Changes')}
                    onPress={handleUpdateProfile}
                    loading={profileLoading}
                    style={styles.saveBtn}
                  />
                </View>
              </KeyboardAvoidingView>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Change Password Modal */}
      <Modal
        visible={passwordModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setPasswordModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setPasswordModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.modalCard}
              >
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{t('change_password', 'Change Password')}</Text>
                  <TouchableOpacity onPress={() => setPasswordModalVisible(false)} style={styles.closeBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <Ionicons name="close" size={24} color={Colors.slate500} />
                  </TouchableOpacity>
                </View>

                <View style={styles.modalBody}>
                  <Input
                    label={t('current_password', 'Current Password')}
                    placeholder={t('placeholder_password', '••••••••')}
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                    secureTextEntry
                  />
                  <Input
                    label={t('new_password', 'New Password')}
                    placeholder={t('placeholder_password', '••••••••')}
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secureTextEntry
                  />
                  <Button
                    title={t('update_password', 'Update Password')}
                    onPress={handleChangePassword}
                    loading={passwordLoading}
                    style={styles.saveBtn}
                  />
                </View>
              </KeyboardAvoidingView>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scrollContent: { paddingBottom: 100 },
  headerContainer: { alignItems: 'center', marginTop: 40, marginBottom: 40 },
  avatarLarge: { width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.emerald, justifyContent: 'center', alignItems: 'center', shadowColor: Colors.emeraldDark, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 8, marginBottom: 16 },
  avatarLargeText: { fontSize: 40, fontWeight: '900', color: Colors.white },
  userName: { fontSize: 24, fontWeight: '800', color: Colors.foreground, marginBottom: 4 },
  userEmail: { fontSize: 15, color: Colors.slate500, fontWeight: '500' },
  
  section: { marginBottom: 24 },
  sectionHeader: { marginLeft: 24, marginBottom: 8, fontSize: 13, fontWeight: '700', color: Colors.slate400, letterSpacing: 1 },
  groupContainer: { backgroundColor: Colors.white, marginHorizontal: 16, borderRadius: 16, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: Colors.white },
  iconBox: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  rowLabel: { flex: 1, fontSize: 16, fontWeight: '600', color: Colors.foreground },
  rowValue: { fontSize: 16, color: Colors.slate500 },
  divider: { height: 1, backgroundColor: Colors.slate100, marginLeft: 64 },
  
  langExpandContainer: { backgroundColor: Colors.slate50 },
  langOption: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 20, marginLeft: 34 },
  langOptionDivider: { borderBottomWidth: 1, borderBottomColor: Colors.slate200 },
  langText: { fontSize: 15, fontWeight: '500', color: Colors.slate600 },
  langTextActive: { fontWeight: '700', color: Colors.emeraldDark },

  logoutText: { flex: 1, fontSize: 16, fontWeight: '700', color: '#dc2626', textAlign: 'center' },
  
  footerContainer: { alignItems: 'center', marginTop: 40 },
  footerText: { fontSize: 13, color: Colors.slate400, fontWeight: '600', marginBottom: 4 },
  versionText: { fontSize: 12, color: Colors.slate300 },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    width: '100%',
    maxWidth: 400,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.slate100,
    paddingBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.foreground,
  },
  closeBtn: {
    padding: 4,
  },
  modalBody: {
    marginTop: 4,
  },
  saveBtn: {
    marginTop: 8,
    width: '100%',
  },
});
