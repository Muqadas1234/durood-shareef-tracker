import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, TextInput, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { Colors } from '@/constants/colors';
import { useAuthStore } from '@/store/authStore';
import { API_BASE_URL } from '@/constants/config';
import { GlassCard } from '@/components/ui/GlassCard';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { documentDirectory, downloadAsync, getContentUriAsync } from 'expo-file-system/legacy';
import * as IntentLauncher from 'expo-intent-launcher';
import { Platform } from 'react-native';

interface DataEntry {
  id: number;
  name: string;
  count: number;
  country: string;
  city: string;
  created_at: string;
}

export function AdminDataScreen() {
  const navigation = useNavigation<any>();
  const token = useAuthStore((s) => s.token);
  const { t } = useTranslation();
  
  const [entries, setEntries] = useState<DataEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCountry, setFilterCountry] = useState('');
  const [filterCity, setFilterCity] = useState('');
  const [searchName, setSearchName] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const baseUrl = API_BASE_URL.replace(/\/$/, '');

  const fetchEntries = async () => {
    setLoading(true);
    try {
      let url = `${baseUrl}/api/admin/data?page=${page}&limit=50`;
      if (searchName) url += `&name=${encodeURIComponent(searchName)}`;
      if (filterCountry) url += `&country=${encodeURIComponent(filterCountry)}`;
      if (filterCity) url += `&city=${encodeURIComponent(filterCity)}`;

      const res = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` } });
      const data = await res.json();
      if (data.success) {
        setEntries(data.data);
        setTotal(data.pagination.total);
      } else {
        Alert.alert('Error', data.error || 'Failed to fetch data');
      }
    } catch (err) {
      Alert.alert('Error', 'Connection error while fetching data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, [page, filterCountry, filterCity, searchName]);

  const handleDeleteSingle = (id: number) => {
    Alert.alert('Confirm Deletion', 'Are you sure you want to permanently delete this entry?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          const res = await fetch(`${baseUrl}/api/admin/data`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ action: 'delete-single', entryId: id })
          });
          const data = await res.json();
          if (data.success) fetchEntries();
          else Alert.alert('Error', data.error);
        } catch {
          Alert.alert('Error', 'Failed to delete entry');
        }
      }}
    ]);
  };

  const handleBulkDelete = () => {
    if (!filterCountry) {
      Alert.alert('Missing Filter', 'Please enter at least a Country to perform a bulk delete.');
      return;
    }

    const msg = filterCity 
      ? `Delete ALL entries from ${filterCity}, ${filterCountry}?`
      : `Delete ALL entries from ${filterCountry}?`;

    Alert.alert('Bulk Delete Confirmation', msg, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete Filtered', style: 'destructive', onPress: async () => {
        try {
          const res = await fetch(`${baseUrl}/api/admin/data`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ action: 'delete-filtered', country: filterCountry, city: filterCity })
          });
          const data = await res.json();
          if (data.success) {
            Alert.alert('Success', data.message);
            fetchEntries();
          } else Alert.alert('Error', data.error);
        } catch {
          Alert.alert('Error', 'Failed to perform bulk delete');
        }
      }}
    ]);
  };

  const handlePurgeAll = () => {
    Alert.alert(
      'PURGE ALL DATA',
      'This will permanently delete ALL recitation data. This action CANNOT be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'DELETE ALL', style: 'destructive', onPress: async () => {
          try {
            const res = await fetch(`${baseUrl}/api/admin/data`, {
              method: 'DELETE',
              headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
              body: JSON.stringify({ action: 'delete-all', confirmText: 'DELETE ALL' })
            });
            const data = await res.json();
            if (data.success) {
              Alert.alert('Purged', data.message);
              setPage(1);
              fetchEntries();
            } else Alert.alert('Error', data.error);
          } catch {
            Alert.alert('Error', 'Failed to purge data');
          }
        }}
      ]
    );
  };

  const handleExportPDF = async () => {
    try {
      const baseUrl = API_BASE_URL.replace(/\/$/, '');
      let exportUrl = `${baseUrl}/api/admin/export-pdf?`;
      if (searchName) exportUrl += `name=${encodeURIComponent(searchName)}&`;
      if (filterCountry) exportUrl += `country=${encodeURIComponent(filterCountry)}&`;
      if (filterCity) exportUrl += `city=${encodeURIComponent(filterCity)}&`;

      const fileUri = (documentDirectory || '') + 'durood_tracker_report.pdf';

      Alert.alert('📥 Downloading PDF', 'Please wait while the report is being generated...');

      const downloadRes = await downloadAsync(exportUrl, fileUri, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (downloadRes.status !== 200) {
        throw new Error('Server returned error');
      }

      if (Platform.OS === 'android') {
        // Open the PDF directly in the device's built-in PDF viewer
        const contentUri = await getContentUriAsync(downloadRes.uri);
        await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
          data: contentUri,
          flags: 1,
          type: 'application/pdf',
        });
      } else {
        // iOS: Open with system viewer
        await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
          data: downloadRes.uri,
          type: 'application/pdf',
        });
      }
    } catch (err: any) {
      console.error('PDF download error:', err);
      Alert.alert('Error', 'Failed to download PDF. Please try again.');
    }
  };

  return (
    <SafeScreen>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.primaryDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Data Admin</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Navigation to Events Admin */}
        <TouchableOpacity style={styles.navCard} onPress={() => navigation.navigate('AdminEvents')}>
          <View style={[styles.iconBox, { backgroundColor: '#8b5cf6' }]}>
            <Ionicons name="calendar" size={24} color="white" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.navCardTitle}>{t('admin_manage_events', 'Manage Events')}</Text>
            <Text style={styles.navCardSub}>{t('admin_manage_events_sub', 'Create, edit, or delete religious events')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={Colors.slate400} />
        </TouchableOpacity>

        {/* Filters Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('admin_filters_search', 'FILTERS & SEARCH')}</Text>
          <GlassCard style={styles.filterCard}>
            <TextInput style={styles.input} placeholder="Search by Name" value={searchName} onChangeText={setSearchName} />
            <View style={styles.row}>
              <TextInput style={[styles.input, { flex: 1 }]} placeholder="Country" value={filterCountry} onChangeText={setFilterCountry} />
              <TextInput style={[styles.input, { flex: 1 }]} placeholder="City" value={filterCity} onChangeText={setFilterCity} />
            </View>
          </GlassCard>
        </View>

        {/* Bulk Actions & Export */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('admin_data_mgmt', 'DATA MANAGEMENT')}</Text>
          <View style={styles.row}>
            <TouchableOpacity style={[styles.actionBtn, styles.exportBtn]} onPress={handleExportPDF}>
              <Ionicons name="download" size={16} color="white" />
              <Text style={styles.exportBtnText}>{t('admin_export_pdf', 'Download PDF Report')}</Text>
            </TouchableOpacity>
          </View>
          <View style={[styles.row, { marginTop: 12 }]}>
            <TouchableOpacity style={[styles.actionBtn, styles.bulkBtn]} onPress={handleBulkDelete}>
              <Ionicons name="trash-bin" size={16} color="#b91c1c" />
              <Text style={styles.bulkBtnText}>{t('admin_delete_filtered', 'Delete Filtered')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, styles.purgeBtn]} onPress={handlePurgeAll}>
              <Ionicons name="warning" size={16} color="white" />
              <Text style={styles.purgeBtnText}>{t('admin_purge_all', 'Purge All')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Data List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('admin_recorded_entries', 'RECORDED ENTRIES')} ({total})</Text>
          {loading ? (
            <ActivityIndicator size="large" color={Colors.emerald} style={{ marginTop: 20 }} />
          ) : entries.length === 0 ? (
            <Text style={styles.emptyText}>No data found matching your filters.</Text>
          ) : (
            <View style={styles.listContainer}>
              {entries.map((item, i) => (
                <View key={item.id} style={[styles.listItem, i === entries.length - 1 && { borderBottomWidth: 0 }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={styles.itemLoc}>{item.city}, {item.country}</Text>
                    <Text style={styles.itemDate}>{new Date(item.created_at).toLocaleString()}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.itemCount}>+{item.count.toLocaleString()}</Text>
                    <TouchableOpacity style={styles.deleteIcon} onPress={() => handleDeleteSingle(item.id)}>
                      <Ionicons name="trash" size={16} color="#ef4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Pagination */}
          <View style={styles.pagination}>
            <TouchableOpacity disabled={page === 1} onPress={() => setPage(p => p - 1)} style={[styles.pageBtn, page === 1 && { opacity: 0.5 }]}>
              <Ionicons name="chevron-back" size={20} color={Colors.emeraldDark} />
            </TouchableOpacity>
            <Text style={styles.pageText}>{t('admin_page', 'Page')} {page}</Text>
            <TouchableOpacity disabled={entries.length < 50} onPress={() => setPage(p => p + 1)} style={[styles.pageBtn, entries.length < 50 && { opacity: 0.5 }]}>
              <Ionicons name="chevron-forward" size={20} color={Colors.emeraldDark} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 },
  backBtn: { marginRight: 12, padding: 4 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: Colors.primaryDark },
  
  scrollContent: { padding: 12, paddingBottom: 80 },
  
  navCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, padding: 20, borderRadius: 16, marginBottom: 24, shadowColor: '#64748b', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 2 },
  iconBox: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  navCardTitle: { fontSize: 18, fontWeight: '800', color: Colors.foreground },
  navCardSub: { fontSize: 13, color: Colors.slate500, marginTop: 4 },

  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: Colors.slate400, letterSpacing: 1, marginBottom: 8, marginLeft: 8 },
  
  filterCard: { padding: 16, gap: 12 },
  input: { backgroundColor: Colors.slate50, borderWidth: 1, borderColor: Colors.slate200, borderRadius: 10, padding: 12, fontSize: 15, color: Colors.primaryDark },
  row: { flexDirection: 'row', gap: 12 },
  
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 12, gap: 8 },
  exportBtn: { backgroundColor: Colors.primaryDark },
  exportBtnText: { color: 'white', fontWeight: '700', fontSize: 13 },
  bulkBtn: { backgroundColor: '#fef2f2', borderWidth: 1, borderColor: '#fecaca' },
  bulkBtnText: { color: '#b91c1c', fontWeight: '700', fontSize: 13 },
  purgeBtn: { backgroundColor: '#ef4444' },
  purgeBtnText: { color: 'white', fontWeight: '700', fontSize: 13 },

  listContainer: { backgroundColor: Colors.white, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: Colors.slate100 },
  listItem: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.slate100 },
  itemName: { fontSize: 15, fontWeight: '700', color: Colors.foreground },
  itemLoc: { fontSize: 13, color: Colors.slate500, marginTop: 2 },
  itemDate: { fontSize: 11, color: Colors.slate400, marginTop: 4 },
  itemCount: { fontSize: 16, fontWeight: '900', color: Colors.emeraldDark, marginBottom: 8 },
  deleteIcon: { padding: 8, backgroundColor: '#fef2f2', borderRadius: 8 },
  emptyText: { textAlign: 'center', color: Colors.slate400, padding: 20 },

  pagination: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 16, gap: 16 },
  pageBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.emerald50, justifyContent: 'center', alignItems: 'center' },
  pageText: { fontSize: 15, fontWeight: '700', color: Colors.slate600 },
});
