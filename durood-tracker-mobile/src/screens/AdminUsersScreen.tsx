import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, FlatList, ActivityIndicator, TextInput, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { Colors } from '@/constants/colors';
import { useAuthStore } from '@/store/authStore';
import { API_BASE_URL } from '@/constants/config';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

interface User {
  id: string;
  email: string;
  full_name: string;
  is_approved: boolean;
  created_at: string;
}

type TabType = 'pending' | 'approved';

export function AdminUsersScreen() {
  const { t } = useTranslation();
  const token = useAuthStore((s) => s.token);
  const baseUrl = API_BASE_URL.replace(/\/$/, '');
  const navigation = useNavigation();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('pending');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.users) {
        setUsers(data.users);
      } else {
        Alert.alert(t('error', 'Error'), data.error || 'Failed to load users');
      }
    } catch (err) {
      Alert.alert(t('error', 'Error'), 'Connection error while fetching users');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    setActionLoadingId(id);
    try {
      const res = await fetch(`${baseUrl}/api/admin/users/${id}/approve`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setUsers(prev => prev.map(u => u.id === id ? { ...u, is_approved: true } : u));
      } else {
        Alert.alert(t('error', 'Error'), data.error || 'Failed to approve user');
      }
    } catch (err) {
      Alert.alert(t('error', 'Error'), 'Network error');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRevoke = async (id: string) => {
    setActionLoadingId(id);
    try {
      const res = await fetch(`${baseUrl}/api/admin/users/${id}/revoke`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setUsers(prev => prev.map(u => u.id === id ? { ...u, is_approved: false } : u));
      } else {
        Alert.alert(t('error', 'Error'), data.error || 'Failed to revoke user');
      }
    } catch (err) {
      Alert.alert(t('error', 'Error'), 'Network error');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'Remove User',
      'Are you sure you want to completely remove this user account?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            setActionLoadingId(id);
            try {
              const res = await fetch(`${baseUrl}/api/admin/users/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
              });
              const data = await res.json();
              if (data.success) {
                setUsers(prev => prev.filter(u => u.id !== id));
              } else {
                Alert.alert(t('error', 'Error'), data.error || 'Failed to delete user');
              }
            } catch (err) {
              Alert.alert(t('error', 'Error'), 'Network error');
            } finally {
              setActionLoadingId(null);
            }
          }
        }
      ]
    );
  };

  const displayedUsers = useMemo(() => {
    let filtered = users.filter(u => (activeTab === 'approved' ? u.is_approved : !u.is_approved));
    if (searchQuery.trim() !== '') {
      const lowerQuery = searchQuery.toLowerCase();
      filtered = filtered.filter(
        u => u.full_name?.toLowerCase().includes(lowerQuery) || u.email?.toLowerCase().includes(lowerQuery)
      );
    }
    return filtered;
  }, [users, activeTab, searchQuery]);

  const renderItem = ({ item }: { item: User }) => {
    const initial = item.full_name ? item.full_name.charAt(0).toUpperCase() : '?';
    return (
      <View style={styles.userCard}>
        <View style={styles.cardTopRow}>
          <LinearGradient
            colors={item.is_approved ? ['#10b981', '#059669'] : ['#f59e0b', '#d97706']}
            style={styles.avatarGradient}
          >
            <Text style={styles.avatarLetter}>{initial}</Text>
          </LinearGradient>

          <View style={styles.userInfo}>
            <Text style={styles.userName}>{item.full_name}</Text>
            {/* Removed numberOfLines={1} to show full email */}
            <Text style={styles.userEmail}>{item.email}</Text>
          </View>
        </View>

        <View style={styles.actionSection}>
          {item.is_approved ? (
            <TouchableOpacity
              style={[styles.btnAction, styles.btnRevoke]}
              onPress={() => handleRevoke(item.id)}
              disabled={actionLoadingId === item.id}
            >
              {actionLoadingId === item.id ? (
                <ActivityIndicator size="small" color="#c2410c" />
              ) : (
                <Text style={styles.txtRevoke}>Revoke</Text>
              )}
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.btnAction, styles.btnApprove]}
              onPress={() => handleApprove(item.id)}
              disabled={actionLoadingId === item.id}
            >
              {actionLoadingId === item.id ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.txtApprove}>Approve</Text>
              )}
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.btnDelete}
            onPress={() => handleDelete(item.id)}
            disabled={actionLoadingId === item.id}
          >
            <Ionicons name="trash" size={20} color="#ef4444" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeScreen>
      <View style={styles.screenBg}>
        {/* Header */}
        <View style={styles.headerBar}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.btnBack}>
            <Ionicons name="arrow-back" size={26} color={Colors.foreground} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>User Approvals</Text>
          <TouchableOpacity onPress={fetchUsers} style={styles.btnRefresh}>
            <Ionicons name="sync" size={24} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Modern Pill Tabs */}
        <View style={styles.tabsWrapper}>
          <TouchableOpacity
            style={[styles.pillTab, activeTab === 'pending' && styles.pillActive]}
            onPress={() => setActiveTab('pending')}
            activeOpacity={0.8}
          >
            <Text style={[styles.pillText, activeTab === 'pending' && styles.pillTextActive]}>Pending</Text>
            {activeTab === 'pending' && users.filter(u => !u.is_approved).length > 0 && (
              <View style={styles.badgePending}>
                <Text style={styles.badgeText}>{users.filter(u => !u.is_approved).length}</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.pillTab, activeTab === 'approved' && styles.pillActive]}
            onPress={() => setActiveTab('approved')}
            activeOpacity={0.8}
          >
            <Text style={[styles.pillText, activeTab === 'approved' && styles.pillTextActive]}>Approved</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchWrap}>
          <Ionicons name="search" size={20} color="#64748b" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search email or name..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#94a3b8"
            autoCapitalize="none"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#cbd5e1" />
            </TouchableOpacity>
          )}
        </View>

        {/* Content */}
        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Syncing Users...</Text>
          </View>
        ) : (
          <FlatList
            data={displayedUsers}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.listPadding}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Ionicons 
                  name={activeTab === 'pending' ? 'checkmark-done-circle-outline' : 'folder-open-outline'} 
                  size={60} 
                  color="#cbd5e1" 
                />
                <Text style={styles.emptyTitle}>
                  {activeTab === 'pending' ? 'All Caught Up!' : 'No Users'}
                </Text>
                <Text style={styles.emptySub}>
                  {searchQuery 
                    ? 'No users match your search criteria.' 
                    : activeTab === 'pending' 
                      ? 'There are no pending accounts waiting for approval.' 
                      : 'You have not approved any users yet.'}
                </Text>
              </View>
            }
          />
        )}
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  screenBg: {
    flex: 1,
    backgroundColor: '#f8fafc', // Clean, light, modern background
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
  },
  btnBack: {
    padding: 6,
    marginLeft: -6,
  },
  btnRefresh: {
    padding: 6,
    marginRight: -6,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: -0.5,
  },
  tabsWrapper: {
    flexDirection: 'row',
    backgroundColor: '#e2e8f0',
    borderRadius: 30, // Highly rounded pill shape
    padding: 4,
    marginHorizontal: 20,
    marginBottom: 20,
  },
  pillTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 30,
  },
  pillActive: {
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3, // Premium shadow for active tab
  },
  pillText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#64748b',
  },
  pillTextActive: {
    color: Colors.primary, // Vibrant accent color
    fontWeight: '700',
  },
  badgePending: {
    backgroundColor: '#f43f5e', // Vibrant rose color for pending alerts
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 8,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16, // Modern rounded corners
    marginBottom: 20,
    shadowColor: '#64748b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#334155',
    fontWeight: '500',
  },
  listPadding: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  userCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20, // Modern soft corners
    padding: 16,
    marginBottom: 16,
    shadowColor: '#64748b',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 3,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start', // Allow email to wrap
    marginBottom: 16,
  },
  avatarGradient: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  avatarLetter: {
    fontSize: 22,
    fontWeight: '800',
    color: '#ffffff',
  },
  userInfo: {
    flex: 1, // Takes up remaining space
    justifyContent: 'center',
    paddingTop: 4,
  },
  userName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  userEmail: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
    lineHeight: 20,
  },
  actionSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 16,
  },
  btnAction: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14, // Pill-like inner buttons
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  btnApprove: {
    backgroundColor: '#10b981', // Vibrant Emerald for approval
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  txtApprove: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
  },
  btnRevoke: {
    backgroundColor: '#ffedd5', // Soft orange for revoke
  },
  txtRevoke: {
    color: '#ea580c',
    fontWeight: '700',
    fontSize: 15,
  },
  btnDelete: {
    padding: 12,
    backgroundColor: '#fee2e2',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: '#64748b',
    fontSize: 15,
    fontWeight: '500',
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#334155',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySub: {
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: 15,
    lineHeight: 22,
  },
});
