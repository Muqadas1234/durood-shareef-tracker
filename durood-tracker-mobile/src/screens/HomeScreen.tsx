import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, Dimensions, Image } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { useDashboardData } from '@/hooks/useDuroodData';
import { useEvents } from '@/hooks/useEvents';
import { Colors } from '@/constants/colors';
import { useAuthStore } from '@/store/authStore';
import { ActionGrid } from '@/components/ui/ActionGrid';
import { apiFetch } from '@/api/client';
import { API_BASE_URL } from '@/constants/config';
import { getEventStatus, parseEventDateTime, formatEventTime } from '@/utils/format';
import { useLanguage } from '@/context/LanguageContext';

const { width } = Dimensions.get('window');

export function HomeScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const { data, isLoading, isFetching, refetch } = useDashboardData();
  const { data: events } = useEvents();
  const user = useAuthStore((s) => s.user);

  const { tDynamic } = useLanguage();

  const activeEvents = events
    ? events
        .filter((e) => getEventStatus(e) !== 'completed')
        .slice(0, 3)
    : [];


  const handlePressProtected = (screenName: string, params?: any) => {
    const isAuthenticated = useAuthStore.getState().isAuthenticated;
    if (!isAuthenticated) {
      navigation.navigate('Login');
    } else {
      if (params) {
        navigation.navigate(screenName, params);
      } else {
        navigation.navigate(screenName);
      }
    }
  };

  const resolveBannerUri = (bannerImage?: string): string | null => {
    if (!bannerImage) return null;
    if (bannerImage.startsWith('data:') || bannerImage.startsWith('http')) {
      return bannerImage;
    }
    return `${API_BASE_URL.replace(/\/$/, '')}${bannerImage.startsWith('/') ? '' : '/'}${bannerImage}`;
  };

  const [isPlaying, setIsPlaying] = useState(false);
  const soundRef = useRef<Audio.Sound | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnreadCount = async () => {
    try {
      const res = await apiFetch<{ success: boolean; unreadCount: number }>('/api/notifications');
      if (res.success) {
        setUnreadCount(res.unreadCount || 0);
      }
    } catch (err) {
      console.warn('Failed to fetch unread notifications count:', err);
    }
  };

  useEffect(() => {
    fetchUnreadCount();
    const unsubscribe = navigation.addListener('focus', () => {
      fetchUnreadCount();
    });
    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    Audio.setAudioModeAsync({
      allowsRecordingIOS: false, playsInSilentModeIOS: true, staysActiveInBackground: true,
    }).catch(err => console.warn('setAudioModeAsync error:', err));
    return () => {
      if (soundRef.current) soundRef.current.unloadAsync().catch(err => console.warn('Unload error:', err));
    };
  }, []);

  const togglePlayDurood = async () => {
    try {
      if (soundRef.current === null) {
        const { sound } = await Audio.Sound.createAsync(
          { uri: 'https://durood-shareef-tracker.vercel.app/durood-sin-remover.mp4' },
          { shouldPlay: true, isLooping: true }
        );
        soundRef.current = sound;
        setIsPlaying(true);
      } else {
        const status = await soundRef.current.getStatusAsync();
        if (status.isLoaded) {
          if (status.isPlaying) {
            await soundRef.current.pauseAsync();
            setIsPlaying(false);
          } else {
            await soundRef.current.playAsync();
            setIsPlaying(true);
          }
        }
      }
    } catch (error) {
      console.warn('Playback error:', error);
      setIsPlaying(false);
    }
  };

  const actionItems = [
    { id: '1', title: 'Log Recitation', icon: 'add-circle', color: Colors.emerald, onPress: () => handlePressProtected('Log') },
    { id: '2', title: 'Dashboard', icon: 'analytics', color: '#3b82f6', onPress: () => handlePressProtected('Dashboard') },
    { id: '3', title: 'Events', icon: 'calendar', color: '#8b5cf6', onPress: () => handlePressProtected('Events') },
    { id: '4', title: 'Listen', icon: isPlaying ? 'pause-circle' : 'play-circle', color: '#f59e0b', onPress: togglePlayDurood },
    { id: '5', title: 'Alerts', icon: 'notifications', color: '#ef4444', onPress: () => handlePressProtected('Notifications') },
    { id: '6', title: 'Profile', icon: 'person', color: '#10b981', onPress: () => handlePressProtected('Profile') },
  ];

  const rewards = [1, 2, 3].map(num => ({
    id: num.toString(),
    title: t(`home_virtue_${num}`),
    sub: t(`home_virtue_${num}_sub`)
  }));

  const hadiths = [1, 2, 3].map(num => ({
    id: num.toString(),
    text: num === 1 ? t('home_hadith_text') : t(`home_hadith_${num}_text`),
    source: num === 1 ? t('home_hadith_source') : t(`home_hadith_${num}_source`)
  }));

  return (
    <SafeScreen scrollable={false} onRefresh={() => refetch()} refreshing={isFetching}>
      {/* 1. Top App Bar */}
      <View style={styles.appBar}>
        <View style={styles.appBarLeft}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0).toUpperCase() || 'U'}</Text>
          </View>
          <View>
            <Text style={styles.greeting}>Good Morning,</Text>
            <Text style={styles.userName}>{user?.name || 'Guest'}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => handlePressProtected('Notifications')} style={styles.bellIcon}>
          <Ionicons name="notifications-outline" size={24} color={Colors.foreground} />
          {unreadCount > 0 && <View style={styles.badge} />}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* 2. Hero Banner */}
        <View style={styles.heroBanner}>
          <View style={styles.heroOverlay} />
          
          <Text style={styles.bismillah}>بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</Text>
          <Text style={styles.calligraphy}>
            اَللّٰهُمَّ صَلِّ عَلٰى سَیِّدِنَا مُحَمَّدِنِ النَّبِیِّ الْاُمِّیِّ وَعَلٰى اٰلِهٖ وَاَصْحَابِهٖ وَبَارِكْ وَسَلِّمْ
          </Text>
          
          <Image 
            source={require('../../assets/images/logo2.png')} 
            style={{ width: 150, height: 150, resizeMode: 'contain', marginBottom: 12, marginTop: 12 }} 
          />
          <Text style={styles.heroSubtitle}>
            A collaborative platform to log, track, and celebrate the recitation of Durood Sharif worldwide. Join the live spiritual connection.
          </Text>
          
          <Button 
            title={isPlaying ? "Pause Audio" : "Listen Durood Shareef"} 
            icon={isPlaying ? "pause" : "play"} 
            onPress={togglePlayDurood} 
            style={styles.heroBtn} 
          />
        </View>

        {/* 3. Quick Action Grid */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
        </View>
        <ActionGrid items={actionItems as any} />

        {/* 4. Global Counter Section (Compact) */}
        {user && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Global Analytics</Text>
            </View>
            <View style={styles.analyticsGrid}>
              <GlassCard style={styles.analyticsCard}>
                <Ionicons name="earth" size={24} color={Colors.emerald} />
                <Text style={styles.analyticsValue}>{data?.totalCount?.toLocaleString() || 0}</Text>
                <Text style={styles.analyticsLabel}>Total Recitations</Text>
              </GlassCard>
              <GlassCard style={styles.analyticsCard}>
                <Ionicons name="people" size={24} color="#3b82f6" />
                <Text style={styles.analyticsValue}>{data?.totalSubmissions?.toLocaleString() || 0}</Text>
                <Text style={styles.analyticsLabel}>Active Users</Text>
              </GlassCard>
            </View>
          </>
        )}

        {/* 5. Upcoming Events Carousel */}
        <View style={styles.sectionHeaderRow}>
          <View style={{ width: 60 }} />
          <Text style={[styles.sectionTitle, { flex: 1, textAlign: 'center' }]}>Upcoming Events</Text>
          <TouchableOpacity onPress={() => handlePressProtected('Events')} style={{ width: 60, alignItems: 'flex-end' }}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          horizontal
          pagingEnabled
          snapToInterval={width}
          snapToAlignment="center"
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          contentContainerStyle={{ paddingBottom: 24 }}
          data={activeEvents}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <View style={{ width: width, alignItems: 'center' }}>
              <GlassCard style={[styles.eventCard, { width: width * 0.85, padding: 20, alignItems: 'center' }]}>
                <Ionicons name="calendar-outline" size={32} color={Colors.slate400} />
                <Text style={[styles.eventTitle, { textAlign: 'center', marginHorizontal: 0 }]}>No Upcoming Events</Text>
              </GlassCard>
            </View>
          }
          renderItem={({ item, index }) => {
            const bannerUri = resolveBannerUri(item.banner_image);
            const hasMore = index < activeEvents.length - 1;
            return (
              <View style={{ width: width, alignItems: 'center' }}>
                <TouchableOpacity 
                  onPress={() => handlePressProtected('EventDetails', { id: item.id })}
                  activeOpacity={0.9}
                >
                  <GlassCard style={[styles.eventCard, { width: width * 0.85 }]}>
                    {bannerUri ? (
                      <Image 
                        source={{ uri: bannerUri }} 
                        style={{ height: 120, width: '100%' }} 
                        resizeMode="cover" 
                      />
                    ) : (
                      <View style={styles.eventImagePlaceholder}>
                        <Ionicons name="calendar" size={32} color={Colors.emeraldDark} />
                      </View>
                    )}
                    <Text style={styles.eventTitle} numberOfLines={1}>{tDynamic(item.title)}</Text>
                    <Text style={styles.eventDate}>
                      {tDynamic(parseEventDateTime(item.event_date, item.start_time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))} • {tDynamic(formatEventTime(item.start_time))}
                    </Text>
                    {hasMore && (
                      <View style={styles.swipeArrow}>
                        <Ionicons name="chevron-forward" size={18} color={Colors.slate400} />
                      </View>
                    )}
                  </GlassCard>
                </TouchableOpacity>
              </View>
            );
          }}
        />

        {/* 6. Spiritual Rewards Carousel */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Spiritual Rewards</Text>
        </View>
        <FlatList
          horizontal
          pagingEnabled
          snapToInterval={width}
          snapToAlignment="center"
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          contentContainerStyle={{ paddingBottom: 24 }}
          data={rewards}
          renderItem={({ item, index }) => (
            <View style={{ width: width, alignItems: 'center' }}>
              <GlassCard style={[styles.rewardCard, { width: width * 0.85 }]}>
                <View style={styles.rewardIcon}>
                  <Text style={styles.rewardNumber}>{index + 1}</Text>
                </View>
                <Text style={styles.rewardTitle} numberOfLines={3}>{item.title}</Text>
                <Text style={styles.rewardSub}>{item.sub}</Text>
                {index < rewards.length - 1 && (
                  <View style={styles.swipeArrow}>
                    <Ionicons name="chevron-forward" size={18} color={Colors.slate400} />
                  </View>
                )}
              </GlassCard>
            </View>
          )}
        />

        {/* 7. Hadith & Quotes Carousel */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Daily Guidance</Text>
        </View>
        <FlatList
          horizontal
          pagingEnabled
          snapToInterval={width}
          snapToAlignment="center"
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          contentContainerStyle={{ paddingBottom: 100 }}
          data={hadiths}
          renderItem={({ item, index }) => (
            <View style={{ width: width, alignItems: 'center' }}>
              <View style={[styles.hadithCard, { width: width * 0.85 }]}>
                <Ionicons name="book" size={24} color={Colors.emerald} style={{ marginBottom: 12 }} />
                <Text style={styles.hadithText}>{item.text}</Text>
                <Text style={styles.hadithSource}>— {item.source}</Text>
                {index < hadiths.length - 1 && (
                  <View style={styles.swipeArrow}>
                    <Ionicons name="chevron-forward" size={18} color={Colors.slate400} />
                  </View>
                )}
              </View>
            </View>
          )}
        />
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  appBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 16 },
  appBarLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.emerald, justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: Colors.white, fontSize: 18, fontWeight: '800' },
  greeting: { fontSize: 13, color: Colors.slate500, fontWeight: '600' },
  userName: { fontSize: 18, color: Colors.foreground, fontWeight: '800' },
  bellIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.white, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: Colors.cardBorder },
  badge: { position: 'absolute', top: 12, right: 12, width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.error },
  scrollContent: { paddingVertical: 12 },
  heroBanner: { marginHorizontal: 16, marginBottom: 24, padding: 24, borderRadius: 24, backgroundColor: Colors.primaryDark, overflow: 'hidden', alignItems: 'center' },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(5, 150, 105, 0.4)' },
  bismillah: { fontSize: 14, fontStyle: 'italic', color: Colors.emeraldLight, textAlign: 'center', marginBottom: 8, zIndex: 1 },
  calligraphy: { fontSize: 20, fontWeight: '700', color: Colors.white, textAlign: 'center', lineHeight: 32, marginBottom: 16, paddingHorizontal: 4, zIndex: 1 },
  orgName: { fontSize: 16, fontWeight: '900', color: Colors.goldLight, textAlign: 'center', letterSpacing: 1, marginBottom: 20, zIndex: 1 },
  heroTitle: { fontSize: 18, color: Colors.white, fontWeight: '800', textAlign: 'center', marginBottom: 8, zIndex: 1 },
  heroSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.85)', textAlign: 'center', marginBottom: 24, zIndex: 1, lineHeight: 20 },
  heroBtn: { zIndex: 1, backgroundColor: Colors.emerald, width: '100%', borderRadius: 12 },
  sectionHeader: { paddingHorizontal: 16, marginBottom: 12, alignItems: 'center' },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: Colors.foreground, textAlign: 'center' },
  seeAll: { fontSize: 14, fontWeight: '700', color: Colors.emerald },
  analyticsGrid: { flexDirection: 'row', paddingHorizontal: 16, gap: 12, marginBottom: 24 },
  analyticsCard: { flex: 1, alignItems: 'flex-start', padding: 20 },
  analyticsValue: { fontSize: 24, fontWeight: '900', color: Colors.foreground, marginTop: 12 },
  analyticsLabel: { fontSize: 12, color: Colors.slate500, fontWeight: '600', marginTop: 4 },
  eventCard: { width: width * 0.85, padding: 0, overflow: 'hidden', position: 'relative' },
  eventImagePlaceholder: { height: 120, backgroundColor: 'rgba(5, 150, 105, 0.1)', justifyContent: 'center', alignItems: 'center' },
  eventTitle: { fontSize: 15, fontWeight: '800', color: Colors.foreground, margin: 12, marginBottom: 4 },
  eventDate: { fontSize: 13, color: Colors.slate500, fontWeight: '600', marginLeft: 12, marginBottom: 12 },
  rewardCard: { padding: 16, position: 'relative', backgroundColor: '#f0faf5', borderColor: 'rgba(5, 150, 105, 0.15)', borderWidth: 1 },
  rewardIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(5, 150, 105, 0.12)', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  rewardNumber: { color: Colors.emerald, fontWeight: '900', fontSize: 16 },
  rewardTitle: { fontSize: 12.5, fontWeight: '600', color: Colors.foreground, lineHeight: 18, marginBottom: 8, paddingRight: 24 },
  rewardSub: { fontSize: 11, color: '#64748b', fontWeight: '700' },
  hadithCard: { backgroundColor: Colors.white, borderRadius: 20, padding: 24, borderWidth: 1, borderColor: Colors.cardBorder, shadowColor: '#64748b', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 2, position: 'relative' },
  hadithText: { fontSize: 16, fontWeight: '600', color: Colors.foreground, lineHeight: 24, fontStyle: 'italic', marginBottom: 16, paddingRight: 24 },
  hadithSource: { fontSize: 13, fontWeight: '800', color: Colors.emerald },
  swipeArrow: {
    position: 'absolute',
    right: 12,
    top: '50%',
    marginTop: -9,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    opacity: 0.7,
  },
});
