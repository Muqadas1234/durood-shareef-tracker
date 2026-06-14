import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, KeyboardAvoidingView, Platform, Dimensions, ActivityIndicator, Modal, FlatList, TextInput } from 'react-native';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { ConnectionBanner } from '@/components/layout/ConnectionBanner';
import { useDashboardData, useSubmitDurood } from '@/hooks/useDuroodData';
import { Colors } from '@/constants/colors';
import { useAuthStore } from '@/store/authStore';
import { Input } from '@/components/ui/Input';
import { LinearGradient } from 'expo-linear-gradient';
import { COUNTRIES } from '@/constants/countries';

export function LogDuroodScreen() {
  const { t } = useTranslation();
  const { refetch } = useDashboardData();
  const submitMutation = useSubmitDurood();
  const user = useAuthStore((s) => s.user);
  
  const [count, setCount] = useState('');
  const [name, setName] = useState(user?.name || '');
  const [country, setCountry] = useState(user?.country || 'Pakistan');
  const [city, setCity] = useState(user?.city || '');
  const [success, setSuccess] = useState(false);
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [searchCountry, setSearchCountry] = useState('');

  const filteredCountries = COUNTRIES.filter(c => c.toLowerCase().includes(searchCountry.toLowerCase()));

  const handleSubmit = async () => {
    const numCount = Number(count);
    if (!numCount || numCount <= 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(t('error_validation', 'Validation'), t('error_invalid_count', 'Please enter a valid count.'));
      return;
    }

    if (!user) {
      Alert.alert(t('error', 'Error'), t('error_session_expired', 'Session expired. Please log in again.'));
      return;
    }

    try {
      await submitMutation.mutateAsync({
        name: name || user.name,
        count: Math.min(100000, numCount),
        country: country || user.country,
        city: city || user.city,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSuccess(true);
      setCount('');
      setTimeout(() => setSuccess(false), 4000);
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(t('error', 'Error'), err instanceof Error ? err.message : t('error_network'));
    }
  };

  return (
    <SafeScreen>
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ConnectionBanner onRetry={() => refetch()} />

        <ScrollView 
          contentContainerStyle={styles.scrollContent} 
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <View style={styles.iconBox}>
              <Ionicons name="book" size={24} color={Colors.emeraldDark} />
            </View>
            <Text style={styles.headerTitle}>{t('log_title', 'Log Durood')}</Text>
            <Text style={styles.headerSubtitle}>{t('log_subtitle', 'Submit your recitations to the global counter')}</Text>
          </View>

          {success ? (
            <View style={styles.successBanner}>
              <View style={styles.successIconCircle}>
                <Ionicons name="checkmark" size={32} color="white" />
              </View>
              <Text style={styles.successTitle}>{t('log_masha_allah', 'MashaAllah!')}</Text>
              <Text style={styles.successSubtitle}>{t('log_success_subtitle', 'Your Durood has been successfully added to the global counter.')}</Text>
              
              <TouchableOpacity style={styles.logAnotherBtn} onPress={() => setSuccess(false)}>
                <Text style={styles.logAnotherText}>{t('log_another_btn', 'Log Another Recitation')}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.formCard}>
              <View style={styles.formGroup}>
                <Input 
                  label={t('log_full_name', 'Full Name')}
                  placeholder={t('log_placeholder_name', 'e.g. Ali Azlan')} 
                  value={name} 
                  onChangeText={setName} 
                />
              </View>

              <View style={styles.row}>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.customLabel}>{t('log_country', 'Country')}</Text>
                  <TouchableOpacity 
                    style={styles.pickerBtn} 
                    onPress={() => { setSearchCountry(''); setShowCountryPicker(true); }}
                  >
                    <Text style={[styles.pickerBtnText, !country && { color: Colors.slate400 }]}>
                      {country || t('log_select_country', 'Select Country')}
                    </Text>
                    <Ionicons name="chevron-down" size={16} color={Colors.slate400} />
                  </TouchableOpacity>
                </View>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Input 
                    label={t('log_city', 'City')}
                    placeholder={t('log_placeholder_city', 'e.g. Karachi')} 
                    value={city} 
                    onChangeText={setCity} 
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Input 
                  label={t('log_total_count', 'Total Count Recited')}
                  placeholder={t('log_placeholder_count', 'Enter number (e.g. 1000)')} 
                  value={count} 
                  onChangeText={setCount} 
                  keyboardType="number-pad"
                  style={styles.countInput}
                />
              </View>

              <TouchableOpacity 
                style={styles.submitWrapper} 
                activeOpacity={0.8}
                onPress={handleSubmit}
                disabled={submitMutation.isPending}
              >
                <LinearGradient 
                  colors={[Colors.emerald, Colors.emeraldDark]} 
                  style={[styles.submitBtn, submitMutation.isPending && { opacity: 0.7 }]}
                >
                  {submitMutation.isPending ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <>
                      <Text style={styles.submitText}>{t('log_btn_submit', 'Submit Durood')}</Text>
                      <Ionicons name="send" size={18} color="white" style={{ marginLeft: 8 }} />
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}

        </ScrollView>

        {/* Country Picker Modal */}
        <Modal visible={showCountryPicker} animationType="slide" transparent={true}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t('log_select_country', 'Select Country')}</Text>
                <TouchableOpacity onPress={() => setShowCountryPicker(false)}>
                  <Ionicons name="close-circle" size={28} color={Colors.slate400} />
                </TouchableOpacity>
              </View>
              
              <View style={styles.searchBox}>
                <Ionicons name="search" size={20} color={Colors.slate400} style={{ marginRight: 8 }} />
                <TextInput 
                  style={styles.searchInput}
                  placeholder={t('log_search_country', 'Search country...')}
                  value={searchCountry}
                  onChangeText={setSearchCountry}
                />
              </View>

              <FlatList
                data={filteredCountries}
                keyExtractor={item => item}
                renderItem={({item}) => (
                  <TouchableOpacity 
                    style={styles.countryItem}
                    onPress={() => {
                      setCountry(item);
                      setShowCountryPicker(false);
                    }}
                  >
                    <Text style={[styles.countryItemText, country === item && styles.countryItemTextActive]}>
                      {item}
                    </Text>
                    {country === item && <Ionicons name="checkmark" size={20} color={Colors.emeraldDark} />}
                  </TouchableOpacity>
                )}
                contentContainerStyle={{ paddingBottom: 24 }}
                showsVerticalScrollIndicator={false}
              />
            </View>
          </View>
        </Modal>

      </KeyboardAvoidingView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#ecfdf5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#d1fae5',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.primaryDark,
    textAlign: 'center',
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.slate500,
    textAlign: 'center',
    fontWeight: '500',
  },
  formCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#94a3b8',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  formGroup: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  customLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.slate600,
    marginBottom: 6,
    marginLeft: 4,
  },
  pickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.slate50,
    borderWidth: 1,
    borderColor: Colors.slate200,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    height: 52,
  },
  pickerBtnText: {
    fontSize: 15,
    color: Colors.primaryDark,
    fontWeight: '500',
  },
  countInput: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.primaryDark,
    paddingVertical: 14,
    backgroundColor: '#f8fafc',
    borderColor: '#e2e8f0',
  },
  submitWrapper: {
    marginTop: 8,
    borderRadius: 16,
    shadowColor: Colors.emeraldDark,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
  },
  submitText: {
    fontSize: 16,
    fontWeight: '800',
    color: 'white',
    letterSpacing: 0.5,
  },
  
  /* Modal Styles */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '80%',
    padding: 24,
    paddingBottom: 0,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.primaryDark,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.slate50,
    borderWidth: 1,
    borderColor: Colors.slate200,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.primaryDark,
  },
  countryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.slate100,
  },
  countryItemText: {
    fontSize: 16,
    color: Colors.slate600,
    fontWeight: '500',
  },
  countryItemTextActive: {
    color: Colors.emeraldDark,
    fontWeight: '800',
  },

  successBanner: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    shadowColor: Colors.emerald,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#d1fae5',
    marginTop: 10,
  },
  successIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.emerald,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: Colors.emerald,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  successTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.primaryDark,
    marginBottom: 12,
  },
  successSubtitle: {
    fontSize: 15,
    color: Colors.slate500,
    textAlign: 'center',
    fontWeight: '500',
    lineHeight: 22,
    marginBottom: 32,
  },
  logAnotherBtn: {
    backgroundColor: '#f1f5f9',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 16,
  },
  logAnotherText: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.slate600,
  }
});
