import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image,
  TouchableOpacity, Share, ActivityIndicator, Dimensions
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEventDetails } from '@/hooks/useEvents';
import { Colors } from '@/constants/colors';
import { API_BASE_URL } from '@/constants/config';

const { width } = Dimensions.get('window');
const BANNER_HEIGHT = 280;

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
        message: `Join me at ${event.title} on ${new Date(event.event_date).toLocaleDateString()}!\nVenue: ${event.venue}`,
      });
    } catch {}
  };

  const bannerUri = resolveBannerUri(event.banner_image);

  // Compute status dynamically in local time to prevent database timezone offset issues
  let status: 'upcoming' | 'live' | 'completed' = event.status as any || 'upcoming';
  try {
    const dateOnly = event.event_date.split('T')[0];
    const startDt = new Date(`${dateOnly}T${event.start_time}`);
    const endDt = new Date(`${dateOnly}T${event.end_time}`);
    const now = new Date();
    if (now < startDt) {
      status = 'upcoming';
    } else if (now >= startDt && now < endDt) {
      status = 'live';
    } else {
      status = 'completed';
    }
  } catch (e) {}

  const statusColor =
    status === 'live' ? '#ef4444' :
    status === 'upcoming' ? Colors.emerald :
    Colors.slate400;

  const statusLabel =
    status === 'live' ? 'Live Now' :
    status === 'upcoming' ? 'Upcoming' : 'Completed';

  return (
    <View style={styles.container}>
      {/* Floating back + share buttons */}
      <SafeAreaView style={styles.floatingHeader} edges={['top']}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={Colors.primaryDark} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn} onPress={handleShare}>
          <Ionicons name="share-outline" size={22} color={Colors.primaryDark} />
        </TouchableOpacity>
      </SafeAreaView>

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
          <Text style={styles.eventTitle}>{event.title}</Text>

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
                  {new Date(event.event_date).toLocaleDateString('en-GB', {
                    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
                  })}
                </Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={[styles.infoIcon, { backgroundColor: '#eff6ff' }]}>
                <Ionicons name="time-outline" size={18} color="#3b82f6" />
              </View>
              <View style={styles.infoText}>
                <Text style={styles.infoLabel}>Time</Text>
                <Text style={styles.infoValue}>{event.start_time} — {event.end_time}</Text>
              </View>
            </View>

            {event.venue ? (
              <View style={styles.infoRow}>
                <View style={[styles.infoIcon, { backgroundColor: '#fef3c7' }]}>
                  <Ionicons name="location-outline" size={18} color="#d97706" />
                </View>
                <View style={styles.infoText}>
                  <Text style={styles.infoLabel}>Venue</Text>
                  <Text style={styles.infoValue}>{event.venue}</Text>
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
                  <Text style={styles.infoValue}>{event.organizer}</Text>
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
                <Text style={styles.description}>{event.description}</Text>
              </View>
            </>
          ) : null}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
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
});
