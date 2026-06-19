import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image,
  TouchableOpacity, Share, ActivityIndicator, Dimensions,
  TextInput, Alert, KeyboardAvoidingView, Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEventDetails } from '@/hooks/useEvents';
import { Colors } from '@/constants/colors';
import { API_BASE_URL } from '@/constants/config';
import { apiFetch } from '@/api/client';

import { getEventStatus, parseEventDateTime, formatEventTime } from '@/utils/format';
import { useLanguage } from '@/context/LanguageContext';

const { width } = Dimensions.get('window');
const BANNER_HEIGHT = 280;

const MEMBER_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function resolveBannerUri(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  return `${API_BASE_URL.replace(/\/$/, '')}${url}`;
}

export function EventDetailsScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { id } = route.params;
  const { data: event, isLoading } = useEventDetails(id);
  const { tDynamic } = useLanguage();
  const insets = useSafeAreaInsets();

  // Attendance States
  const [hasAttended, setHasAttended] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [members, setMembers] = useState(1);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // Check if already attended + load cached name/city
    const loadState = async () => {
      const attended = await AsyncStorage.getItem(`event_attended_${id}`);
      if (attended === 'true') setHasAttended(true);
      const cachedName = await AsyncStorage.getItem('durood_tracker_name');
      const cachedCity = await AsyncStorage.getItem('durood_tracker_city');
      if (cachedName) setName(cachedName);
      if (cachedCity) setCity(cachedCity);
    };
    loadState();
  }, [id]);

  const handleAttendSubmit = async () => {
    if (!name.trim() || !city.trim()) {
      Alert.alert('Required', 'Please fill in both Name and City fields.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ success: boolean; error?: string }>(`/api/events/${id}/attend`, {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          city: city.trim(),
          members: Number(members) || 1,
          feedback: feedback.trim() || null,
        }),
      });

      if (res.success) {
        setHasAttended(true);
        setShowForm(false);
        await AsyncStorage.setItem(`event_attended_${id}`, 'true');
        await AsyncStorage.setItem('durood_tracker_name', name.trim());
        await AsyncStorage.setItem('durood_tracker_city', city.trim());
        Alert.alert('✅ Success', 'Your attendance has been registered. JazakAllah Khair!');
      } else {
        Alert.alert('Error', res.error || 'Failed to submit attendance');
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'A network error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.emerald} />
        <Text style={styles.loadingText}>Loading event...</Text>
      </View>
    );
  }

  if (!event) {
    return (
      <View style={styles.loadingContainer}>
        <Ionicons name="alert-circle-outline" size={48} color={Colors.slate400} />
        <Text style={styles.loadingText}>Event not found</Text>
      </View>
    );
  }

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Join me at ${tDynamic(event.title)} on ${new Date(event.event_date).toLocaleDateString()}!\nVenue: ${tDynamic(event.venue)}`,
      });
    } catch {}
  };

  const bannerUri = resolveBannerUri(event.banner_image);

  // Compute status dynamically in local time using shared utility
  const status = getEventStatus(event);

  const statusColor =
    status === 'live' ? '#ef4444' :
    status === 'upcoming' ? Colors.emerald :
    Colors.slate400;

  const statusLabel =
    status === 'live' ? 'Live Now' :
    status === 'upcoming' ? tDynamic('upcoming') : tDynamic('completed');

  return (
    <View style={styles.container}>
      {/* Floating back + share buttons */}
      <View style={[styles.floatingHeader, { paddingTop: insets.top + 16 }]}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={Colors.primaryDark} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn} onPress={handleShare}>
          <Ionicons name="share-outline" size={22} color={Colors.primaryDark} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
          {/* ── BANNER ── */}
          <View style={styles.bannerWrap}>
            {bannerUri ? (
              <Image
                source={{ uri: bannerUri }}
                style={styles.bannerImage}
                resizeMode="cover"
                onError={() => {}}
              />
            ) : (
              <LinearGradient
                colors={[Colors.emerald, Colors.emeraldDark]}
                style={styles.bannerPlaceholder}
              >
                <Ionicons name="calendar" size={72} color="rgba(255,255,255,0.5)" />
              </LinearGradient>
            )}
            {/* Gradient fade bottom */}
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.55)']}
              style={styles.bannerGradient}
            />
            {/* Status badge on banner */}
            <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
              <Text style={styles.statusText}>{statusLabel}</Text>
            </View>
          </View>

          {/* ── SINGLE CONTENT CARD ── */}
          <View style={styles.card}>
            {/* Title */}
            <Text style={styles.eventTitle}>{tDynamic(event.title)}</Text>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Info rows inside one card */}
            <View style={styles.infoSection}>
              <View style={styles.infoRow}>
                <View style={[styles.infoIcon, { backgroundColor: Colors.emerald50 }]}>
                  <Ionicons name="calendar-outline" size={18} color={Colors.emerald600} />
                </View>
                <View style={styles.infoText}>
                  <Text style={styles.infoLabel}>Date</Text>
                  <Text style={styles.infoValue}>
                    {tDynamic(parseEventDateTime(event.event_date, event.start_time).toLocaleDateString('en-GB', {
                      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
                    }))}
                  </Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <View style={[styles.infoIcon, { backgroundColor: '#eff6ff' }]}>
                  <Ionicons name="time-outline" size={18} color="#3b82f6" />
                </View>
                <View style={styles.infoText}>
                  <Text style={styles.infoLabel}>Time</Text>
                  <Text style={styles.infoValue}>{tDynamic(formatEventTime(event.start_time))} — {tDynamic(formatEventTime(event.end_time))}</Text>
                </View>
              </View>

              {event.venue ? (
                <View style={styles.infoRow}>
                  <View style={[styles.infoIcon, { backgroundColor: '#fef3c7' }]}>
                    <Ionicons name="location-outline" size={18} color="#d97706" />
                  </View>
                  <View style={styles.infoText}>
                    <Text style={styles.infoLabel}>Venue</Text>
                    <Text style={styles.infoValue}>{tDynamic(event.venue)}</Text>
                  </View>
                </View>
              ) : null}

              {event.organizer ? (
                <View style={styles.infoRow}>
                  <View style={[styles.infoIcon, { backgroundColor: '#f5f3ff' }]}>
                    <Ionicons name="person-outline" size={18} color="#7c3aed" />
                  </View>
                  <View style={styles.infoText}>
                    <Text style={styles.infoLabel}>Organizer</Text>
                    <Text style={styles.infoValue}>{tDynamic(event.organizer)}</Text>
                  </View>
                </View>
              ) : null}

              {event.contact_number ? (
                <View style={styles.infoRow}>
                  <View style={[styles.infoIcon, { backgroundColor: '#fef2f2' }]}>
                    <Ionicons name="call-outline" size={18} color="#dc2626" />
                  </View>
                  <View style={styles.infoText}>
                    <Text style={styles.infoLabel}>Contact</Text>
                    <Text style={styles.infoValue}>{event.contact_number}</Text>
                  </View>
                </View>
              ) : null}
            </View>

            {/* About section inside same card */}
            {event.description ? (
              <>
                <View style={styles.divider} />
                <View style={styles.aboutSection}>
                  <View style={styles.aboutHeader}>
                    <View style={[styles.infoIcon, { backgroundColor: Colors.emerald50 }]}>
                      <Ionicons name="information-circle-outline" size={18} color={Colors.emerald600} />
                    </View>
                    <Text style={styles.aboutTitle}>About Event</Text>
                  </View>
                  <Text style={styles.description}>{tDynamic(event.description)}</Text>
                </View>
              </>
            ) : null}
          </View>

          {/* ── ATTENDANCE CARD ── */}
          <View style={styles.attendanceCard}>
            <View style={styles.attendanceHeader}>
              <View style={[styles.infoIcon, { backgroundColor: Colors.emerald50 }]}>
                <Ionicons name="checkmark-circle-outline" size={18} color={Colors.emerald600} />
              </View>
              <Text style={styles.attendanceTitle}>Track Attendance</Text>
            </View>

            {hasAttended ? (
              <View style={styles.attendedBox}>
                <View style={styles.attendedIconWrap}>
                  <Ionicons name="checkmark-circle" size={36} color={Colors.emerald} />
                </View>
                <Text style={styles.attendedLabel}>Attendance Registered!</Text>
                <Text style={styles.attendedDesc}>
                  Thank you for marking your attendance at this spiritual gathering. May you be rewarded.
                </Text>
              </View>
            ) : !showForm ? (
              <View style={styles.attendPrompt}>
                <Text style={styles.attendPromptText}>
                  Did you attend this gathering? Tap below to record your attendance.
                </Text>
                <TouchableOpacity
                  style={styles.attendButton}
                  onPress={() => setShowForm(true)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="hand-left" size={16} color="white" />
                  <Text style={styles.attendButtonText}>Event Attended</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.attendForm}>
                {/* Name */}
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Your Name / Handle</Text>
                  <TextInput
                    style={styles.input}
                    value={name}
                    onChangeText={setName}
                    placeholder="Enter your name"
                    placeholderTextColor={Colors.slate400}
                  />
                </View>

                {/* City */}
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>City</Text>
                  <TextInput
                    style={styles.input}
                    value={city}
                    onChangeText={setCity}
                    placeholder="Enter your city"
                    placeholderTextColor={Colors.slate400}
                  />
                </View>

                {/* Members */}
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Total Members Attended</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.memberScroll}>
                    {MEMBER_OPTIONS.map(n => (
                      <TouchableOpacity
                        key={n}
                        style={[styles.memberChip, members === n && styles.memberChipActive]}
                        onPress={() => setMembers(n)}
                      >
                        <Text style={[styles.memberChipText, members === n && styles.memberChipTextActive]}>
                          {n}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                {/* Feedback */}
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Feedback (Optional)</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={feedback}
                    onChangeText={setFeedback}
                    placeholder="Share your thoughts..."
                    placeholderTextColor={Colors.slate400}
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                  />
                </View>

                {/* Buttons */}
                <View style={styles.formButtons}>
                  <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={() => setShowForm(false)}
                  >
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
                    onPress={handleAttendSubmit}
                    disabled={submitting}
                    activeOpacity={0.8}
                  >
                    {submitting ? (
                      <ActivityIndicator size="small" color="white" />
                    ) : (
                      <>
                        <Ionicons name="checkmark" size={16} color="white" />
                        <Text style={styles.submitBtnText}>Submit</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f6f0' },

  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, backgroundColor: '#f8f6f0' },
  loadingText: { fontSize: 15, color: Colors.slate500, fontWeight: '600' },

  floatingHeader: {
    position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20,
    flexDirection: 'row', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 8,
  },
  iconBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.92)',
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 6, elevation: 4,
  },

  /* Banner */
  bannerWrap: { width: width, height: BANNER_HEIGHT, position: 'relative' },
  bannerImage: { width: '100%', height: '100%' },
  bannerPlaceholder: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' },
  bannerGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 120 },
  statusBadge: {
    position: 'absolute', bottom: 16, left: 16,
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20,
  },
  statusText: { color: 'white', fontSize: 12, fontWeight: '800', letterSpacing: 0.5 },

  /* Single Card */
  card: {
    marginHorizontal: 14,
    marginTop: -28,
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 5,
  },

  eventTitle: {
    fontSize: 22, fontWeight: '900', color: Colors.primaryDark,
    lineHeight: 30, marginBottom: 16, textAlign: 'justify',
  },

  divider: { height: 1, backgroundColor: '#f1f5f9', marginBottom: 16 },

  /* Info rows */
  infoSection: { gap: 12 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  infoIcon: {
    width: 38, height: 38, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
  },
  infoText: { flex: 1 },
  infoLabel: {
    fontSize: 10, fontWeight: '800', color: Colors.slate400,
    textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 2,
  },
  infoValue: { fontSize: 14, fontWeight: '700', color: Colors.primaryDark },

  /* About */
  aboutSection: { gap: 10 },
  aboutHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  aboutTitle: { fontSize: 16, fontWeight: '800', color: Colors.primaryDark },
  description: {
    fontSize: 14, lineHeight: 23, color: Colors.slate600,
    fontWeight: '400', textAlign: 'justify',
  },

  /* Attendance Card */
  attendanceCard: {
    marginHorizontal: 14,
    marginTop: 14,
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 5,
  },
  attendanceHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16,
  },
  attendanceTitle: { fontSize: 16, fontWeight: '800', color: Colors.primaryDark },

  /* Attended state */
  attendedBox: {
    backgroundColor: Colors.emerald50,
    borderRadius: 16, padding: 20,
    alignItems: 'center', gap: 8,
    borderWidth: 1, borderColor: Colors.emerald200,
  },
  attendedIconWrap: { marginBottom: 4 },
  attendedLabel: { fontSize: 16, fontWeight: '800', color: Colors.primaryDark },
  attendedDesc: {
    fontSize: 13, color: Colors.slate600, fontWeight: '500',
    textAlign: 'center', lineHeight: 20,
  },

  /* Attend prompt */
  attendPrompt: { alignItems: 'center', gap: 14, paddingVertical: 8 },
  attendPromptText: {
    fontSize: 13, color: Colors.slate500, fontWeight: '600',
    textAlign: 'center', lineHeight: 20,
  },
  attendButton: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.emerald, paddingHorizontal: 24, paddingVertical: 14,
    borderRadius: 16,
    shadowColor: Colors.emerald, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  attendButtonText: { color: 'white', fontSize: 15, fontWeight: '800' },

  /* Attendance Form */
  attendForm: { gap: 14 },
  fieldGroup: { gap: 6 },
  fieldLabel: {
    fontSize: 11, fontWeight: '800', color: Colors.primaryDark,
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  input: {
    backgroundColor: '#f8fafc', borderWidth: 1, borderColor: Colors.slate200,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 14, color: Colors.primaryDark, fontWeight: '600',
  },
  textArea: { minHeight: 80 },

  /* Member chips */
  memberScroll: { flexDirection: 'row', marginTop: 2 },
  memberChip: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: '#f8fafc', borderWidth: 1, borderColor: Colors.slate200,
    justifyContent: 'center', alignItems: 'center', marginRight: 8,
  },
  memberChipActive: {
    backgroundColor: Colors.emerald, borderColor: Colors.emerald,
  },
  memberChipText: { fontSize: 14, fontWeight: '800', color: Colors.slate600 },
  memberChipTextActive: { color: 'white' },

  /* Form buttons */
  formButtons: {
    flexDirection: 'row', gap: 10, marginTop: 4,
  },
  cancelBtn: {
    flex: 1, paddingVertical: 14, borderRadius: 14,
    borderWidth: 1, borderColor: Colors.slate200,
    alignItems: 'center',
  },
  cancelBtnText: { fontSize: 13, fontWeight: '700', color: Colors.slate600 },
  submitBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 14, borderRadius: 14,
    backgroundColor: Colors.emerald,
  },
  submitBtnDisabled: { backgroundColor: Colors.slate300 },
  submitBtnText: { fontSize: 13, fontWeight: '800', color: 'white' },
});

