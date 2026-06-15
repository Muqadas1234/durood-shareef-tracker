import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ImageBackground, Dimensions, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { useEvents, Event } from '@/hooks/useEvents';
import { Colors } from '@/constants/colors';
import { API_BASE_URL } from '@/constants/config';
import { LinearGradient } from 'expo-linear-gradient';
import { getEventStatus, parseEventDateTime, formatEventTime } from '@/utils/format';
import { useLanguage } from '@/context/LanguageContext';

const { width } = Dimensions.get('window');

export function EventsScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const { data: events, isLoading, refetch } = useEvents();
  const { tDynamic } = useLanguage();

  const renderEvent = ({ item }: { item: Event }) => {
    const status = getEventStatus(item);
    const resolveBannerUri = (bannerImage?: string): string | null => {
      if (!bannerImage) return null;
      if (bannerImage.startsWith('data:') || bannerImage.startsWith('http')) {
        return bannerImage;
      }
      return `${API_BASE_URL.replace(/\/$/, '')}${bannerImage.startsWith('/') ? '' : '/'}${bannerImage}`;
    };
    const bannerUri = resolveBannerUri(item.banner_image);

    return (
      <TouchableOpacity 
         style={styles.cardContainer} 
         onPress={() => navigation.navigate('EventDetails', { id: item.id })}
         activeOpacity={0.8}
       >
         <ImageBackground
           source={bannerUri ? { uri: bannerUri } : require('../../assets/madinah.jpg')}
           style={styles.cardBg}
           imageStyle={styles.cardImage}
         >
           <LinearGradient
             colors={['transparent', 'rgba(0,0,0,0.8)']}
             style={styles.gradient}
           />
           
           <View style={styles.badgeContainer}>
             <View style={[
               styles.badge,
               status === 'upcoming' ? styles.badgeUpcoming :
               status === 'live' ? styles.badgeLive : styles.badgeCompleted
             ]}>
               <Text style={styles.badgeText}>
                 {status === 'live' ? t('events_live_now', 'Live Now') : 
                  status === 'upcoming' ? tDynamic('upcoming') : 
                  tDynamic('completed')}
               </Text>
             </View>
           </View>
           
           <View style={styles.content}>
             <Text style={styles.title} numberOfLines={2}>{tDynamic(item.title)}</Text>
             <View style={styles.infoRow}>
               <Ionicons name="calendar" size={14} color={Colors.emeraldLight} />
               <Text style={styles.infoText}>
                 {tDynamic(parseEventDateTime(item.event_date, item.start_time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))} • {tDynamic(formatEventTime(item.start_time))}
               </Text>
             </View>
             <View style={styles.infoRow}>
               <Ionicons name="location" size={14} color={Colors.emeraldLight} />
               <Text style={styles.infoText} numberOfLines={1}>{tDynamic(item.venue)}</Text>
             </View>
           </View>
         </ImageBackground>
       </TouchableOpacity>
    );
  };


  const sortedEvents = events ? [...events].sort((a, b) => {
    const statusA = getEventStatus(a);
    const statusB = getEventStatus(b);
    const statusPriority = { live: 1, upcoming: 2, completed: 3 };
    
    if (statusPriority[statusA] !== statusPriority[statusB]) {
      return statusPriority[statusA] - statusPriority[statusB];
    }
    return new Date(b.event_date).getTime() - new Date(a.event_date).getTime();
  }) : [];

  return (
    <SafeScreen scrollable={false}>
        <FlatList
          data={sortedEvents}
          keyExtractor={(item) => item.id}
          renderItem={renderEvent}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={refetch}
              tintColor={Colors.emerald}
              colors={[Colors.emerald]}
            />
          }
          ListHeaderComponent={
            <View style={styles.header}>
              <Text style={styles.headerTitle}>{t('events_title', 'Religious Events')}</Text>
              <Text style={styles.headerSubtitle}>{t('events_subtitle', 'Discover Mehfils and Programs')}</Text>
            </View>
          }
          ListEmptyComponent={
            !isLoading ? (
              <View style={styles.emptyContainer}>
                <View style={styles.emptyIconBox}>
                  <Ionicons name="calendar-clear" size={48} color={Colors.slate300} />
                </View>
                <Text style={styles.emptyTitle}>{t('events_no_found', 'No Events Found')}</Text>
                <Text style={styles.emptySubtitle}>{t('events_check_back', 'Check back later for upcoming spiritual gatherings.')}</Text>
              </View>
            ) : null
          }
        />
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  header: { padding: 24, paddingBottom: 16 },
  headerTitle: { fontSize: 28, fontWeight: '900', color: Colors.primaryDark },
  headerSubtitle: { fontSize: 15, color: Colors.slate500, fontWeight: '500', marginTop: 4 },
  
  listContainer: { paddingHorizontal: 16, paddingBottom: 100, gap: 20 },
  
  cardContainer: { width: '100%', height: 220, borderRadius: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 6 },
  cardBg: { width: '100%', height: '100%', justifyContent: 'flex-end' },
  cardImage: { borderRadius: 24 },
  gradient: { ...StyleSheet.absoluteFillObject, borderRadius: 24, top: '40%' },
  
  badgeContainer: { position: 'absolute', top: 16, left: 16 },
  badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  badgeUpcoming: { backgroundColor: 'rgba(59, 130, 246, 0.8)' },
  badgeLive: { backgroundColor: 'rgba(239, 68, 68, 0.9)' },
  badgeCompleted: { backgroundColor: 'rgba(30, 41, 59, 0.8)' },
  badgeText: { color: 'white', fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  
  content: { padding: 20 },
  title: { fontSize: 22, fontWeight: '800', color: 'white', marginBottom: 12, textShadowColor: 'rgba(0,0,0,0.3)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, gap: 8 },
  infoText: { fontSize: 13, color: 'rgba(255,255,255,0.9)', fontWeight: '600' },
  
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 100 },
  emptyIconBox: { width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.slate50, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: Colors.slate700 },
  emptySubtitle: { fontSize: 14, color: Colors.slate400, marginTop: 4, textAlign: 'center', paddingHorizontal: 40 },
});
