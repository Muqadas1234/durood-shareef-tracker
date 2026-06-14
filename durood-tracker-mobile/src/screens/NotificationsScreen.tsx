import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SectionList, TouchableOpacity, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { Colors } from '@/constants/colors';
import { apiFetch } from '@/api/client';

interface Notification {
  id: string;
  title: string;
  message: string;
  event_id: string;
  type: string;
  is_unread: boolean;
  created_at: string;
}

const { width } = Dimensions.get('window');

export function NotificationsScreen() {
  const navigation = useNavigation<any>();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await apiFetch<{ success: boolean; data: Notification[] }>('/api/notifications', { method: 'GET' });
      if (res.success) setNotifications(res.data);
    } catch (err) {
      console.warn('Failed to fetch notifications', err);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async () => {
    try {
      await apiFetch('/api/notifications', { method: 'POST' });
    } catch (err) {}
  };

  useEffect(() => {
    fetchNotifications();
    markAsRead();
  }, []);

  // Group notifications into Today and Earlier
  const groupedData = () => {
    const today = new Date().toDateString();
    const todayItems: Notification[] = [];
    const earlierItems: Notification[] = [];

    notifications.forEach((item) => {
      const itemDate = new Date(item.created_at).toDateString();
      if (itemDate === today) {
        todayItems.push(item);
      } else {
        earlierItems.push(item);
      }
    });

    const sections: { title: string; data: Notification[] }[] = [];
    if (todayItems.length > 0) sections.push({ title: 'Today', data: todayItems });
    if (earlierItems.length > 0) sections.push({ title: 'Earlier', data: earlierItems });
    return sections;
  };

  const renderNotification = ({ item, index, section }: any) => {
    const isLast = index === section.data.length - 1;
    const isFirst = index === 0;

    return (
      <TouchableOpacity 
        onPress={() => item.event_id && navigation.navigate('EventDetails', { id: item.event_id })}
        activeOpacity={0.7}
      >
        <View style={[
          styles.card,
          item.is_unread && styles.unreadCard,
          isFirst && styles.cardFirst,
          isLast && styles.cardLast
        ]}>
          <View style={[styles.iconBox, item.type === 'event_announcement' ? { backgroundColor: Colors.emerald50 } : { backgroundColor: '#eff6ff' }]}>
            {item.type === 'event_announcement' ? (
              <Ionicons name="calendar" size={24} color={Colors.emerald} />
            ) : (
              <Ionicons name="notifications" size={24} color="#3b82f6" />
            )}
          </View>
          <View style={styles.content}>
            <Text style={[styles.title, item.is_unread && styles.unreadText]}>{item.title}</Text>
            <Text style={styles.message} numberOfLines={2}>{item.message}</Text>
            <Text style={styles.time}>{new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
          </View>
          {item.is_unread && <View style={styles.unreadDot} />}
        </View>
        {!isLast && <View style={styles.divider} />}
      </TouchableOpacity>
    );
  };

  return (
    <SafeScreen onRefresh={fetchNotifications} refreshing={loading}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notifications</Text>
        {notifications.length > 0 && (
          <TouchableOpacity style={styles.markReadBtn} onPress={() => {}}>
            <Ionicons name="checkmark-done" size={20} color={Colors.emerald} />
          </TouchableOpacity>
        )}
      </View>
      
      <SectionList
        sections={groupedData()}
        keyExtractor={(item) => item.id}
        renderItem={renderNotification}
        renderSectionHeader={({ section: { title } }) => (
          <Text style={styles.sectionHeader}>{title}</Text>
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.empty}>
              <View style={styles.emptyIconBox}>
                <Ionicons name="notifications-off" size={48} color={Colors.slate300} />
              </View>
              <Text style={styles.emptyText}>You're all caught up!</Text>
              <Text style={styles.emptySubtext}>New alerts will appear here.</Text>
            </View>
          ) : null
        }
      />
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 24, paddingBottom: 16 },
  headerTitle: { fontSize: 28, fontWeight: '900', color: Colors.primaryDark },
  markReadBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(5, 150, 105, 0.1)', justifyContent: 'center', alignItems: 'center' },
  
  list: { paddingHorizontal: 16, paddingBottom: 100 },
  sectionHeader: { fontSize: 13, fontWeight: '700', color: Colors.slate400, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8, marginTop: 16, paddingLeft: 8 },
  
  card: { flexDirection: 'row', alignItems: 'flex-start', padding: 16, backgroundColor: Colors.white },
  cardFirst: { borderTopLeftRadius: 16, borderTopRightRadius: 16 },
  cardLast: { borderBottomLeftRadius: 16, borderBottomRightRadius: 16 },
  unreadCard: { backgroundColor: 'rgba(5, 150, 105, 0.02)' },
  divider: { height: 1, backgroundColor: Colors.slate100, marginLeft: 76 },
  
  iconBox: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
  content: { flex: 1, marginLeft: 16 },
  title: { fontSize: 15, fontWeight: '700', color: Colors.foreground, marginBottom: 4 },
  unreadText: { color: Colors.primaryDark, fontWeight: '800' },
  message: { fontSize: 13, color: Colors.slate500, lineHeight: 20 },
  time: { fontSize: 11, color: Colors.slate400, fontWeight: '600', marginTop: 8 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.emerald, marginLeft: 12, marginTop: 6 },
  
  empty: { alignItems: 'center', justifyContent: 'center', paddingVertical: 100 },
  emptyIconBox: { width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.slate50, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  emptyText: { fontSize: 18, fontWeight: '800', color: Colors.slate700 },
  emptySubtext: { fontSize: 14, color: Colors.slate400, marginTop: 4 },
});
