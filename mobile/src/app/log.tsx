import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, ScrollView, View, Text, TextInput, 
  Pressable, ActivityIndicator, Modal, FlatList, Alert 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMobileDuroodTracker } from '@/hooks/useMobileDuroodTracker';
import { useMobileLanguage } from '@/context/LanguageContext';
import * as Haptics from 'expo-haptics';

const ALL_COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria",
  "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan",
  "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Cabo Verde", "Cambodia",
  "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica",
  "Croatia", "Cuba", "Cyprus", "Czechia", "Democratic Republic of the Congo", "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador",
  "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia", "Fiji", "Finland", "France",
  "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau",
  "Guyana", "Haiti", "Holy See", "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq",
  "Ireland", "Israel", "Italy", "Ivory Coast", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati",
  "Kuwait", "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania",
  "Luxembourg", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius",
  "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar", "Namibia",
  "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia", "Norway",
  "Oman", "Pakistan", "Palau", "Palestine", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland",
  "Portugal", "Qatar", "Romania", "Russia", "Rwanda", "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent", "Samoa", "San Marino",
  "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands",
  "Somalia", "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland",
  "Syria", "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey",
  "Turkmenistan", "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan", "Vanuatu",
  "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe"
];

export default function LogScreen() {
  const { submitting, error, submitDurood, getProfile } = useMobileDuroodTracker();
  const { t, language } = useMobileLanguage();

  // Form states
  const [name, setName] = useState('');
  const [count, setCount] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  
  // Tally Counter (Tasbih) states
  const [tasbihCount, setTasbihCount] = useState(0);

  // Country Modal states
  const [countryModalVisible, setCountryModalVisible] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');

  // Load cached profile on mount
  useEffect(() => {
    const cached = getProfile();
    if (cached.name) setName(cached.name);
    if (cached.country) setSelectedCountry(cached.country);
    if (cached.city) setSelectedCity(cached.city);
  }, [getProfile]);

  const triggerLightHaptic = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {
      // Ignore if not supported in simulator
    }
  };

  const handleQuickAdd = (amount: number) => {
    setCount(prev => {
      const current = prev === '' ? 0 : Number(prev);
      return String(current + amount);
    });
    triggerLightHaptic();
  };

  const handleTasbihIncrement = () => {
    setTasbihCount(prev => prev + 1);
    triggerLightHaptic();
  };

  const handleTasbihReset = () => {
    setTasbihCount(0);
    triggerLightHaptic();
  };

  const handleTasbihApply = () => {
    if (tasbihCount > 0) {
      setCount(prev => {
        const current = prev === '' ? 0 : Number(prev);
        return String(current + tasbihCount);
      });
      setTasbihCount(0);
      triggerLightHaptic();
      Alert.alert('Success', `Added +${tasbihCount} to your submission form!`);
    }
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter your name.');
      return;
    }
    if (!count || Number(count) <= 0) {
      Alert.alert('Error', 'Please enter a valid count.');
      return;
    }
    if (!selectedCountry) {
      Alert.alert('Error', 'Please select a country.');
      return;
    }
    if (!selectedCity.trim()) {
      Alert.alert('Error', 'Please enter your city.');
      return;
    }

    const res = await submitDurood(name, Number(count), selectedCountry, selectedCity);

    if (res.success) {
      Alert.alert('Accepted', t('log_success'));
      setCount(''); // Clear count input but retain profile details
    } else {
      Alert.alert('Error', res.error || 'Failed to submit count.');
    }
  };

  const filteredCountries = ALL_COUNTRIES.filter(c => 
    c.toLowerCase().includes(countrySearch.toLowerCase())
  );

  return (
    <ScrollView style={[styles.scrollView, { backgroundColor: '#fdfaf4' }]} contentContainerStyle={styles.contentContainer}>
      <SafeAreaView style={styles.safeArea}>
        
        {/* Tasbih Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Interactive Digital Tasbih</Text>
          <Text style={styles.cardDesc}>
            Tap the circle to count your recitations in real-time during dhikr, then add them to your form.
          </Text>

          <View style={styles.tasbihContainer}>
            <Pressable onPress={handleTasbihIncrement} style={styles.tasbihButton}>
              <Text style={styles.tasbihCountText}>{tasbihCount}</Text>
            </Pressable>

            <View style={styles.tasbihControls}>
              <Pressable onPress={handleTasbihReset} style={styles.resetButton}>
                <Text style={styles.resetButtonText}>Reset</Text>
              </Pressable>
              
              <Pressable 
                onPress={handleTasbihApply} 
                disabled={tasbihCount === 0} 
                style={[styles.applyButton, tasbihCount === 0 && styles.disabledButton]}
              >
                <Text style={styles.applyButtonText}>Add to Form</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Logging Form Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('log_title')}</Text>

          <View style={styles.form}>
            {/* Reciter's Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t('log_field_name')}</Text>
              <TextInput
                style={styles.input}
                placeholder={t('log_placeholder_name')}
                value={name}
                onChangeText={setName}
                maxLength={35}
              />
            </View>

            {/* Durood Count Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t('log_field_count')}</Text>
              <TextInput
                style={[styles.input, styles.monoInput]}
                placeholder={t('log_placeholder_count')}
                keyboardType="numeric"
                value={count}
                onChangeText={(val) => {
                  const cleaned = val.replace(/[^0-9]/g, '');
                  setCount(cleaned === '' ? '' : String(Math.min(100000, Number(cleaned))));
                }}
              />
            </View>

            {/* Country Selector */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t('log_field_country')}</Text>
              <Pressable 
                onPress={() => setCountryModalVisible(true)}
                style={styles.selectTrigger}
              >
                <Text style={[styles.selectTriggerText, !selectedCountry && styles.placeholderText]}>
                  {selectedCountry || t('log_placeholder_country')}
                </Text>
              </Pressable>
            </View>

            {/* City Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t('log_field_city')}</Text>
              <TextInput
                style={styles.input}
                placeholder={t('log_placeholder_city')}
                value={selectedCity}
                onChangeText={setSelectedCity}
                maxLength={35}
              />
            </View>

            {/* Quick Preset Buttons */}
            <View style={styles.presetGroup}>
              <Text style={styles.presetLabel}>{t('log_presets')}</Text>
              <View style={styles.presets}>
                {[100, 500, 1000, 5000].map(amount => (
                  <Pressable 
                    key={amount} 
                    onPress={() => handleQuickAdd(amount)}
                    style={styles.presetButton}
                  >
                    <Text style={styles.presetButtonText}>+{amount.toLocaleString()}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Submit Button */}
            <Pressable 
              onPress={handleSubmit} 
              disabled={submitting}
              style={[styles.submitButton, submitting && styles.disabledButton]}
            >
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitButtonText}>{t('log_btn_submit')}</Text>
              )}
            </Pressable>
          </View>
        </View>

        {/* Niyyah Guidance Card */}
        <View style={[styles.card, styles.niyyahCard]}>
          <Text style={styles.niyyahTitle}>{t('log_niyyah_title')}</Text>
          <Text style={styles.niyyahDesc}>{t('log_niyyah_desc')}</Text>
        </View>

        {/* Country Picker Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={countryModalVisible}
          onRequestClose={() => setCountryModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Select Country</Text>
              
              <TextInput
                style={styles.modalSearchInput}
                placeholder="Search country..."
                value={countrySearch}
                onChangeText={setCountrySearch}
              />

              <FlatList
                data={filteredCountries}
                keyExtractor={(item) => item}
                renderItem={({ item }) => (
                  <Pressable 
                    style={styles.modalItem}
                    onPress={() => {
                      setSelectedCountry(item);
                      setCountryModalVisible(false);
                      setCountrySearch('');
                    }}
                  >
                    <Text style={styles.modalItemText}>{item}</Text>
                  </Pressable>
                )}
                style={styles.modalList}
              />

              <Pressable 
                onPress={() => setCountryModalVisible(false)}
                style={styles.modalCloseButton}
              >
                <Text style={styles.modalCloseButtonText}>Close</Text>
              </Pressable>
            </View>
          </View>
        </Modal>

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
    gap: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#05966915',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0a3a2f',
    marginBottom: 8,
  },
  cardDesc: {
    fontSize: 12,
    color: '#64748b',
    lineHeight: 18,
    marginBottom: 16,
  },
  tasbihContainer: {
    alignItems: 'center',
    gap: 16,
  },
  tasbihButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#059669',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#dfc585',
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  tasbihCountText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    fontFamily: 'monospace',
  },
  tasbihControls: {
    flexDirection: 'row',
    gap: 12,
  },
  resetButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
  },
  resetButtonText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#475569',
  },
  applyButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#e6f4ea',
  },
  applyButtonText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#059669',
  },
  form: {
    gap: 16,
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#059669',
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#05966920',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1e293b',
  },
  monoInput: {
    fontFamily: 'monospace',
  },
  selectTrigger: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#05966920',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  selectTriggerText: {
    fontSize: 14,
    color: '#1e293b',
  },
  placeholderText: {
    color: '#94a3b8',
  },
  presetGroup: {
    gap: 8,
    marginTop: 4,
  },
  presetLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#64748b',
  },
  presets: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#0596690c',
    borderWidth: 1,
    borderColor: '#05966915',
  },
  presetButtonText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#059669',
    fontFamily: 'monospace',
  },
  submitButton: {
    backgroundColor: '#059669',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  disabledButton: {
    opacity: 0.5,
  },
  niyyahCard: {
    backgroundColor: '#05966905',
    borderColor: '#05966910',
  },
  niyyahTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0a3a2f',
    marginBottom: 4,
  },
  niyyahDesc: {
    fontSize: 11,
    color: '#64748b',
    lineHeight: 16,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '75%',
    gap: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0a3a2f',
  },
  modalSearchInput: {
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  modalList: {
    maxHeight: 250,
  },
  modalItem: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  modalItemText: {
    fontSize: 14,
    color: '#334155',
  },
  modalCloseButton: {
    backgroundColor: '#f1f5f9',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalCloseButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#475569',
  },
});
