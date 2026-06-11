import React, { useState } from 'react';
import { 
  StyleSheet, ScrollView, View, Text, 
  Pressable, ActivityIndicator, RefreshControl 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMobileDuroodTracker, DailyLocationStat } from '@/hooks/useMobileDuroodTracker';
import { useMobileLanguage } from '@/context/LanguageContext';

export default function DashboardScreen() {
  const { 
    totalCount, totalSubmissions, countryData, cityData, 
    leaderboard, dailyLocationData, loading, refreshData 
  } = useMobileDuroodTracker();

  const { t, language } = useMobileLanguage();
  const [standingsTab, setStandingsTab] = useState<'countries' | 'cities' | 'reciters'>('countries');
  const [breakdownTab, setBreakdownTab] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  const getRankBadge = (index: number) => {
    if (index === 0) return '🥇';
    if (index === 1) return '🥈';
    if (index === 2) return '🥉';
    return `${index + 1}`;
  };

  // Group dailyLocationData into daily, weekly, or monthly intervals
  const getGroupedBreakdown = (): Array<{ label: string; count: number; locations: DailyLocationStat[] }> => {
    const groups: { [key: string]: { label: string; count: number; locations: DailyLocationStat[] } } = {};

    dailyLocationData.forEach(item => {
      let key = '';
      let label = '';
      const date = new Date(item.date);

      if (breakdownTab === 'daily') {
        key = item.date;
        label = date.toLocaleDateString(language === 'en' ? 'en-US' : 'ur-PK', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
      } else if (breakdownTab === 'weekly') {
        const dayOfWeek = date.getDay();
        const sunday = new Date(date);
        sunday.setDate(date.getDate() - dayOfWeek);
        const saturday = new Date(sunday);
        saturday.setDate(sunday.getDate() + 6);
        key = sunday.toISOString().substring(0, 10);
        
        const start = sunday.toLocaleDateString(language === 'en' ? 'en-US' : 'ur-PK', { month: 'short', day: 'numeric' });
        const end = saturday.toLocaleDateString(language === 'en' ? 'en-US' : 'ur-PK', { month: 'short', day: 'numeric', year: 'numeric' });
        label = `${start} - ${end}`;
      } else {
        key = item.date.substring(0, 7); // YYYY-MM
        label = date.toLocaleDateString(language === 'en' ? 'en-US' : 'ur-PK', {
          year: 'numeric',
          month: 'long'
        });
      }

      if (!groups[key]) {
        groups[key] = { label, count: 0, locations: [] };
      }
      groups[key].count += item.total_count;
      groups[key].locations.push(item);
    });

    return Object.keys(groups)
      .sort((a, b) => b.localeCompare(a))
      .map(k => groups[k]);
  };

  return (
    <ScrollView 
      style={[styles.scrollView, { backgroundColor: '#fdfaf4' }]}
      contentContainerStyle={styles.contentContainer}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={refreshData} colors={['#059669']} />
      }
    >
      <SafeAreaView style={styles.safeArea}>
        
        {/* Global Counter Card */}
        <View style={styles.card}>
          <View style={styles.counterHeader}>
            <Text style={styles.cardTitle}>{t('dash_global_counter')}</Text>
            <Pressable onPress={refreshData} style={styles.refreshButton}>
              <Text style={styles.refreshButtonText}>Refresh</Text>
            </Pressable>
          </View>

          <View style={styles.counterBody}>
            {loading ? (
              <ActivityIndicator color="#059669" size="large" />
            ) : (
              <Text style={styles.counterValue}>{totalCount.toLocaleString()}</Text>
            )}
            <Text style={styles.counterSub}>
              {t('dash_counter_sub')} <Text style={styles.counterSubBold}>{totalSubmissions.toLocaleString()}</Text>
            </Text>
          </View>

          {/* Quick stats details */}
          <View style={styles.quickStatsGrid}>
            <View style={styles.quickStatBox}>
              <Text style={styles.quickStatLabel}>Countries</Text>
              <Text style={styles.quickStatVal}>{countryData.length}</Text>
            </View>
            <View style={styles.quickStatBox}>
              <Text style={styles.quickStatLabel}>Cities</Text>
              <Text style={styles.quickStatVal}>{cityData.length}</Text>
            </View>
          </View>
        </View>

        {/* Standings List Card */}
        <View style={styles.card}>
          <View style={styles.standingsHeader}>
            <Text style={styles.cardTitle}>Global Standings</Text>
            
            {/* Standings Tab Controls */}
            <View style={styles.tabContainer}>
              <Pressable 
                onPress={() => setStandingsTab('countries')}
                style={[styles.tabButton, standingsTab === 'countries' && styles.tabButtonActive]}
              >
                <Text style={[styles.tabButtonText, standingsTab === 'countries' && styles.tabButtonTextActive]}>
                  {t('dash_tab_countries')}
                </Text>
              </Pressable>
              <Pressable 
                onPress={() => setStandingsTab('cities')}
                style={[styles.tabButton, standingsTab === 'cities' && styles.tabButtonActive]}
              >
                <Text style={[styles.tabButtonText, standingsTab === 'cities' && styles.tabButtonTextActive]}>
                  Cities
                </Text>
              </Pressable>
              <Pressable 
                onPress={() => setStandingsTab('reciters')}
                style={[styles.tabButton, standingsTab === 'reciters' && styles.tabButtonActive]}
              >
                <Text style={[styles.tabButtonText, standingsTab === 'reciters' && styles.tabButtonTextActive]}>
                  {t('dash_tab_reciters')}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* List Rendering */}
          <View style={styles.listContainer}>
            {standingsTab === 'countries' && (
              countryData.length === 0 ? (
                <Text style={styles.noDataText}>{t('lead_no_records')}</Text>
              ) : (
                countryData.map((item, index) => (
                  <View key={item.country} style={styles.listItem}>
                    <View style={styles.listItemLeft}>
                      <Text style={styles.rankBadge}>{getRankBadge(index)}</Text>
                      <View>
                        <Text style={styles.itemTitle}>{item.country}</Text>
                        <Text style={styles.itemSub}>{item.submissions} logs</Text>
                      </View>
                    </View>
                    <Text style={styles.itemCount}>{Number(item.total_count).toLocaleString()}</Text>
                  </View>
                ))
              )
            )}

            {standingsTab === 'cities' && (
              cityData.length === 0 ? (
                <Text style={styles.noDataText}>{t('lead_no_records')}</Text>
              ) : (
                cityData.map((item, index) => (
                  <View key={`${item.city}-${item.country}`} style={styles.listItem}>
                    <View style={styles.listItemLeft}>
                      <Text style={styles.rankBadge}>{getRankBadge(index)}</Text>
                      <View>
                        <Text style={styles.itemTitle}>{item.city}</Text>
                        <Text style={styles.itemSub}>{item.country}</Text>
                      </View>
                    </View>
                    <Text style={styles.itemCount}>{Number(item.total_count).toLocaleString()}</Text>
                  </View>
                ))
              )
            )}

            {standingsTab === 'reciters' && (
              leaderboard.length === 0 ? (
                <Text style={styles.noDataText}>{t('lead_no_records')}</Text>
              ) : (
                leaderboard.map((item, index) => (
                  <View key={`${item.name}-${item.city}`} style={styles.listItem}>
                    <View style={styles.listItemLeft}>
                      <Text style={styles.rankBadge}>{getRankBadge(index)}</Text>
                      <View>
                        <Text style={styles.itemTitle}>{item.name}</Text>
                        <Text style={styles.itemSub}>{item.city}, {item.country}</Text>
                      </View>
                    </View>
                    <Text style={styles.itemCount}>{Number(item.total_count).toLocaleString()}</Text>
                  </View>
                ))
              )
            )}
          </View>
        </View>

        {/* Location Breakdown Card */}
        <View style={styles.card}>
          <View style={styles.breakdownHeader}>
            <View>
              <Text style={styles.cardTitle}>{t('dash_breakdown_title')}</Text>
              <Text style={styles.cardDesc}>{t('dash_breakdown_desc')}</Text>
            </View>

            {/* Daily / Weekly / Monthly toggles */}
            <View style={styles.miniTabs}>
              {(['daily', 'weekly', 'monthly'] as const).map(tab => (
                <Pressable
                  key={tab}
                  onPress={() => setBreakdownTab(tab)}
                  style={[styles.miniTabButton, breakdownTab === tab && styles.miniTabButtonActive]}
                >
                  <Text style={[styles.miniTabButtonText, breakdownTab === tab && styles.miniTabButtonTextActive]}>
                    {tab === 'daily' ? 'D' : tab === 'weekly' ? 'W' : 'M'}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Grouped Breakdown Items */}
          <View style={styles.breakdownList}>
            {getGroupedBreakdown().length === 0 ? (
              <Text style={styles.noDataText}>{t('lead_no_records')}</Text>
            ) : (
              getGroupedBreakdown().map((group, idx) => (
                <View key={idx} style={styles.breakdownGroup}>
                  <View style={styles.breakdownGroupHeader}>
                    <Text style={styles.breakdownGroupLabel}>{group.label}</Text>
                    <Text style={styles.breakdownGroupCount}>{group.count.toLocaleString()}</Text>
                  </View>

                  <View style={styles.breakdownGroupContent}>
                    {group.locations.map((loc, lIdx) => (
                      <View key={lIdx} style={styles.breakdownLocRow}>
                        <View>
                          <Text style={styles.breakdownLocName}>{loc.city}, {loc.country}</Text>
                          <Text style={styles.breakdownLocSub}>{loc.reciters || 'Anonymous'}</Text>
                        </View>
                        <Text style={styles.breakdownLocCount}>+{loc.total_count.toLocaleString()}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))
            )}
          </View>
        </View>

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
  counterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingBottom: 10,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0a3a2f',
  },
  cardDesc: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  refreshButton: {
    backgroundColor: '#0596690c',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#05966920',
  },
  refreshButtonText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#059669',
  },
  counterBody: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  counterValue: {
    fontSize: 36,
    fontWeight: '900',
    color: '#0a3a2f',
    letterSpacing: -1,
  },
  counterSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 6,
  },
  counterSubBold: {
    fontWeight: 'bold',
    color: '#0a3a2f',
  },
  quickStatsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 16,
  },
  quickStatBox: {
    flex: 1,
    backgroundColor: '#05966908',
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#05966910',
  },
  quickStatLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#64748b',
    textTransform: 'uppercase',
  },
  quickStatVal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#059669',
    marginTop: 4,
  },
  standingsHeader: {
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingBottom: 12,
    marginBottom: 12,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    padding: 2,
    borderRadius: 10,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabButtonActive: {
    backgroundColor: '#059669',
  },
  tabButtonText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#64748b',
  },
  tabButtonTextActive: {
    color: '#fff',
  },
  listContainer: {
    gap: 8,
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#0596690a',
  },
  listItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  rankBadge: {
    fontSize: 16,
    width: 24,
    textAlign: 'center',
    fontWeight: 'bold',
    color: '#64748b',
  },
  itemTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#334155',
  },
  itemSub: {
    fontSize: 10,
    color: '#94a3b8',
    marginTop: 2,
  },
  itemCount: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#059669',
    fontFamily: 'monospace',
  },
  noDataText: {
    fontSize: 12,
    color: '#94a3b8',
    textAlign: 'center',
    paddingVertical: 20,
  },
  breakdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingBottom: 12,
    marginBottom: 16,
  },
  miniTabs: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    padding: 2,
    borderRadius: 8,
    gap: 2,
  },
  miniTabButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  miniTabButtonActive: {
    backgroundColor: '#059669',
  },
  miniTabButtonText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#64748b',
  },
  miniTabButtonTextActive: {
    color: '#fff',
  },
  breakdownList: {
    gap: 12,
  },
  breakdownGroup: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#05966910',
    backgroundColor: '#f8fafc',
    overflow: 'hidden',
  },
  breakdownGroupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#e6f4ea80',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#05966910',
  },
  breakdownGroupLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#0a3a2f',
  },
  breakdownGroupCount: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#059669',
  },
  breakdownGroupContent: {
    padding: 10,
    gap: 8,
  },
  breakdownLocRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f080',
  },
  breakdownLocName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#334155',
  },
  breakdownLocSub: {
    fontSize: 10,
    color: '#94a3b8',
    marginTop: 2,
  },
  breakdownLocCount: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#059669',
  },
});
