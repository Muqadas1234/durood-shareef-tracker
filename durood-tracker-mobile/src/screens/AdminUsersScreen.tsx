import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, FlatList, ActivityIndicator, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { Colors } from '@/constants/colors';
import { useAuthStore } from '@/store/authStore';
import { API_BASE_URL } from '@/constants/config';
import { GlassCard } from '@/components/ui/GlassCard';
import { LinearGradient } from 'expo-linear-gradient';

interface User {
  id: string;
  email: string;
  full_name: string;
  is_approved: boolean;
  created_at: string;
}

export function AdminUsersScreen() {
  const token = useAuthStore((s) => s.token);
  const baseUrl = API_BASE_URL.replace(/\/$/, '');
  const navigation = useNavigation();

  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredUsers(users);
    } else {
      const lowerQuery = searchQuery.toLowerCase();
      setFilteredUsers(
        users.filter(
          u => u.full_name?.toLowerCase().includes(lowerQuery) || u.email?.toLowerCase().includes(lowerQuery)
        )
      );
    }
  }, [searchQuery, users]);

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
        Alert.alert('Error', data.error || 'Failed to load users');
      }
    } catch (err) {
      Alert.alert('Error', 'Connection error while fetching users');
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
        Alert.alert('Error', data.error || 'Failed to approve user');
      }
    } catch (err) {
      Alert.alert('Error', 'Network error');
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
        Alert.alert('Error', data.error || 'Failed to revoke user');
      }
    } catch (err) {
      Alert.alert('Error', 'Network error');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'Delete User',
      'Are you sure you want to permanently delete this user? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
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
                Alert.alert('Error', data.error || 'Failed to delete user');
              }
            } catch (err) {
              Alert.alert('Error', 'Network error');
            } finally {
              setActionLoadingId(null);
            }
          }
        }
      ]
    );
  };

  const renderItem = ({ item }: { item: User }) => (
    <GlassCard style={styles.card}>
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.name}>{item.full_name}</Text>
          <Text style={styles.email}>{item.email}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: item.is_approved ? Colors.primary + '20' : '#fee2e2' }]}>
          <Text style={[styles.statusText, { color: item.is_approved ? Colors.primary : '#dc2626' }]}>
            {item.is_approved ? 'Approved' : 'Pending'}
          </Text>
        </View>
      </View>

      <View style={styles.actionRow}>
        {item.is_approved ? (
          <TouchableOpacity
            style={[styles.actionBtn, styles.revokeBtn]}
            onPress={() => handleRevoke(item.id)}
            disabled={actionLoadingId === item.id}
          >
            {actionLoadingId === item.id ? <ActivityIndicator size="small" color="#c2410c" /> : <Text style={styles.revokeText}>Revoke Access</Text>}
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.actionBtn, styles.approveBtn]}
            onPress={() => handleApprove(item.id)}
            disabled={actionLoadingId === item.id}
          >
            {actionLoadingId === item.id ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.approveText}>Approve Access</Text>}
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => handleDelete(item.id)}
          disabled={actionLoadingId === item.id}
        >
          <Ionicons name="trash-outline" size={20} color="#ef4444" />
        </TouchableOpacity>
      </View>
    </GlassCard>
  );

  return (
    <SafeScreen>
      <LinearGradient colors={[Colors.background, '#f1f5f9']} style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.foreground} />
          </TouchableOpacity>
          <Text style={styles.title}>Manage Users</Text>
          <TouchableOpacity onPress={fetchUsers}>
            <Ionicons name="refresh" size={24} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#94a3b8" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search users..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#94a3b8"
          />
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
        ) : (
          <FlatList
            data={filteredUsers}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.listContainer}
            ListEmptyComponent={<Text style={styles.emptyText}>No users found.</Text>}
          />
        )}
      </LinearGradient>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
  },
  backBtn: {
    padding: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.foreground,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: Colors.foreground,
  },
  loader: {
    marginTop: 40,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  emptyText: {
    textAlign: 'center',
    color: '#64748b',
    marginTop: 30,
    fontSize: 16,
  },
  card: {
    marginBottom: 12,
    padding: 15,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.foreground,
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: '#64748b',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 12,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 10,
  },
  approveBtn: {
    backgroundColor: Colors.primary,
  },
  revokeBtn: {
    backgroundColor: '#ffedd5',
  },
  approveText: {
    color: '#fff',
    fontWeight: '600',
  },
  revokeText: {
    color: '#c2410c',
    fontWeight: '600',
  },
  deleteBtn: {
    padding: 10,
    backgroundColor: '#fee2e2',
    borderRadius: 8,
  },
});
