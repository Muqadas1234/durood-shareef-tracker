import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { useDashboardData } from '@/hooks/useDuroodData';
import { Colors } from '@/constants/colors';
import { LinearGradient } from 'expo-linear-gradient';
import DateTimePicker from '@react-native-community/datetimepicker';

const { width } = Dimensions.get('window');

type LeaderboardTab = 'countries' | 'cities' | 'reciters';
type BreakdownTab = 'daily' | 'weekly' | 'monthly';

export default function DashboardScreen() {
  const { t } = useTranslation();
  const { data, isLoading, isFetching, refetch } = useDashboardData();
  
  const [leaderboardTab, setLeaderboardTab] = useState<LeaderboardTab>('countries');
  const [breakdownTab, setBreakdownTab] = useState<BreakdownTab>('daily');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [expandedLocations, setExpandedLocations] = useState<Record<string, boolean>>({});
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [showCityDropdown, setShowCityDropdown] = useState(false);

  const toggleLocationExpand = (locKey: string) => {
    setExpandedLocations((prev) => ({
      ...prev,
      [locKey]: !prev[locKey]
    }));
  };

  const topCountry = data?.countryData?.[0]?.country || 'N/A';
  const topCity = data?.cityData?.[0] ? `${data.cityData[0].city}, ${data.cityData[0].country}` : 'N/A';

  const renderGlobalCounter = () => (
    <LinearGradient colors={[Colors.emeraldDark, Colors.emerald]} style={styles.heroCard}>
      <View style={styles.heroHeader}>
        <View style={styles.heroTitleRow}>
          <Ionicons name="globe-outline" size={20} color="rgba(255,255,255,0.8)" />
          <Text style={styles.heroTitle}>GLOBAL COUNTER</Text>
        </View>
        <TouchableOpacity style={styles.heroRefreshBtn} onPress={() => refetch()}>
          <Ionicons name="refresh" size={18} color="white" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.heroMain}>
        <Text style={styles.heroCountText}>{data?.totalCount?.toLocaleString() || '0'}</Text>
        <View style={styles.heroBadge}>
          <Ionicons name="people" size={14} color={Colors.emeraldDark} />
          <Text style={styles.heroBadgeText}>{data?.totalSubmissions?.toLocaleString() || '0'} Submissions</Text>
        </View>
      </View>

      <View style={styles.heroGrid}>
        <View style={styles.heroGridBox}>
          <Text style={styles.heroGridLabel}>ACTIVE COUNTRIES</Text>
          <Text style={styles.heroGridValue}>{data?.countryData?.length || 0}</Text>
        </View>
        <View style={styles.heroGridDivider} />
        <View style={styles.heroGridBox}>
          <Text style={styles.heroGridLabel}>ACTIVE CITIES</Text>
          <Text style={styles.heroGridValue}>{data?.cityData?.length || 0}</Text>
        </View>
      </View>

      <View style={[styles.heroGrid, { marginTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)', paddingTop: 12 }]}>
        <View style={styles.heroGridBox}>
          <Text style={styles.heroGridLabel}>TOP COUNTRY</Text>
          <Text style={styles.heroGridValueString} numberOfLines={1}>{topCountry}</Text>
        </View>
        <View style={styles.heroGridDivider} />
        <View style={styles.heroGridBox}>
          <Text style={styles.heroGridLabel}>TOP CITY</Text>
          <Text style={styles.heroGridValueString} numberOfLines={1}>{topCity}</Text>
        </View>
      </View>
    </LinearGradient>
  );

  const renderLeaderboards = () => {
    let listData: any[] = [];
    if (leaderboardTab === 'countries') listData = data?.countryData || [];
    else if (leaderboardTab === 'cities') listData = data?.cityData || [];
    else listData = data?.leaderboard || [];

    return (
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionTitle}>{t('dash_leaderboard_title', 'Global Leaderboards')}</Text>
            <Text style={styles.sectionSubtitle}>{t('dash_leaderboard_subtitle', 'Top regions & individuals')}</Text>
          </View>
        </View>

        <View style={styles.pillScroll}>
          <TouchableOpacity style={[styles.pill, leaderboardTab === 'countries' && styles.pillActive]} onPress={() => setLeaderboardTab('countries')}>
            <Text style={[styles.pillText, leaderboardTab === 'countries' && styles.pillTextActive]}>{t('dash_tab_countries', 'Countries')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.pill, leaderboardTab === 'cities' && styles.pillActive]} onPress={() => setLeaderboardTab('cities')}>
            <Text style={[styles.pillText, leaderboardTab === 'cities' && styles.pillTextActive]}>{t('dash_tab_cities', 'Cities')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.pill, leaderboardTab === 'reciters' && styles.pillActive]} onPress={() => setLeaderboardTab('reciters')}>
            <Text style={[styles.pillText, leaderboardTab === 'reciters' && styles.pillTextActive]}>{t('dash_tab_reciters', 'Reciters')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.listCard}>
          {listData.length === 0 ? <Text style={styles.emptyText}>No data available</Text> : listData.slice(0, 5).map((item, index) => (
            <View key={index} style={[styles.listRow, index === listData.slice(0, 5).length - 1 && { borderBottomWidth: 0 }]}>
              <View style={[styles.rankCircle, index === 0 && { backgroundColor: '#fef3c7', borderColor: '#fde68a' }, index === 1 && { backgroundColor: '#f1f5f9', borderColor: '#cbd5e1' }, index === 2 && { backgroundColor: '#ffedd5', borderColor: '#fdba74' }]}>
                <Text style={[styles.rankText, index === 0 && { color: '#d97706' }, index === 1 && { color: '#64748b' }, index === 2 && { color: '#ea580c' }]}>{index + 1}</Text>
              </View>
              <View style={styles.listInfo}>
                <Text style={styles.listName}>
                  {leaderboardTab === 'countries' ? item.country : leaderboardTab === 'cities' ? item.city : item.name}
                </Text>
                {leaderboardTab !== 'reciters' && (
                  <Text style={styles.listLogs}>{item.submissions} active logs</Text>
                )}
              </View>
              <View style={styles.listRight}>
                <Text style={styles.listCount}>{item.total_count?.toLocaleString()}</Text>
                <Text style={styles.listCountLabel}>Total</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderBreakdown = () => {
    const dailyLocationData = data?.dailyLocationData || [];

    const uniqueCountries = Array.from(
      new Set(dailyLocationData.map((item) => item.country?.trim()))
    ).filter(Boolean).sort();

    const uniqueCities = Array.from(
      new Set(
        dailyLocationData
          .filter((item) => !selectedCountry || item.country?.trim().toLowerCase() === selectedCountry.toLowerCase())
          .map((item) => item.city?.trim())
      )
    ).filter(Boolean).sort();

    let listData = [...dailyLocationData];

    if (selectedDate) {
      const targetDateStr = selectedDate.toISOString().split('T')[0];
      listData = listData.filter((d) => d.date.startsWith(targetDateStr));
    }

    if (selectedCountry) {
      listData = listData.filter((d) => d.country?.trim().toLowerCase() === selectedCountry.toLowerCase());
    }

    if (selectedCity) {
      listData = listData.filter((d) => d.city?.trim().toLowerCase() === selectedCity.toLowerCase());
    }

    return (
      <View style={[styles.sectionContainer, { marginTop: 32 }]}>
        <View style={styles.sectionHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionTitle}>{t('dash_location_breakdown', 'Location Breakdown')}</Text>
            <Text style={styles.sectionSubtitle}>{t('dash_detailed_daily', 'Detailed daily recitations')}</Text>
          </View>
        </View>

        <View>
          <View style={styles.pillScroll}>
            <TouchableOpacity style={[styles.pill, breakdownTab === 'daily' && styles.pillActive]} onPress={() => setBreakdownTab('daily')}>
              <Text style={[styles.pillText, breakdownTab === 'daily' && styles.pillTextActive]}>{t('dash_breakdown_daily', 'Daily')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.pill, breakdownTab === 'weekly' && styles.pillActive]} onPress={() => setBreakdownTab('weekly')}>
              <Text style={[styles.pillText, breakdownTab === 'weekly' && styles.pillTextActive]}>{t('dash_breakdown_weekly', 'Weekly')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.pill, breakdownTab === 'monthly' && styles.pillActive]} onPress={() => setBreakdownTab('monthly')}>
              <Text style={[styles.pillText, breakdownTab === 'monthly' && styles.pillTextActive]}>{t('dash_breakdown_monthly', 'Monthly')}</Text>
            </TouchableOpacity>
          </View>

          {/* Date Picker Row */}
          <View style={styles.dateFilterRow}>
            <TouchableOpacity style={[styles.dateFilterBtn, selectedDate && styles.dateFilterBtnActive]} onPress={() => setShowDatePicker(true)}>
              <Ionicons name="calendar" size={16} color={selectedDate ? 'white' : Colors.slate600} style={{ marginRight: 6 }} />
              <Text style={[styles.dateFilterText, selectedDate && styles.dateFilterTextActive]}>
                {selectedDate 
                  ? breakdownTab === 'monthly' 
                    ? `${t('dash_filtered', 'Filtered')}: ${selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`
                    : breakdownTab === 'weekly'
                    ? `${t('dash_filtered', 'Week of')}: ${selectedDate.toLocaleDateString()}`
                    : `${t('dash_filtered', 'Filtered')}: ${selectedDate.toLocaleDateString()}`
                  : breakdownTab === 'monthly'
                    ? t('dash_select_month', 'Select Month (Pick any date)')
                    : breakdownTab === 'weekly'
                    ? t('dash_select_week', 'Select Week (Pick any date)')
                    : t('dash_filter_date', 'Filter by Date')
                }
              </Text>
            </TouchableOpacity>
            {selectedDate && (
              <TouchableOpacity style={styles.clearDateBtn} onPress={() => setSelectedDate(null)}>
                <Ionicons name="close-circle" size={24} color={Colors.slate400} />
              </TouchableOpacity>
            )}
          </View>

          {/* Geolocation Dropdown Selectors */}
          <View style={styles.dropdownContainer}>
            {/* Country Dropdown */}
            <View style={styles.dropdownWrapper}>
              <Text style={styles.dropdownLabel}>Country</Text>
              <TouchableOpacity 
                style={styles.dropdownSelector} 
                onPress={() => {
                  setShowCountryDropdown(!showCountryDropdown);
                  setShowCityDropdown(false);
                }}
              >
                <Text style={styles.dropdownSelectorText} numberOfLines={1}>
                  {selectedCountry || 'All Countries'}
                </Text>
                <Ionicons 
                  name={showCountryDropdown ? 'chevron-up' : 'chevron-down'} 
                  size={16} 
                  color={Colors.slate600} 
                />
              </TouchableOpacity>
              
              {showCountryDropdown && (
                <View style={styles.dropdownMenu}>
                  <ScrollView nestedScrollEnabled style={styles.dropdownMenuList}>
                    <TouchableOpacity 
                      style={[styles.dropdownMenuItem, !selectedCountry && styles.dropdownMenuItemActive]}
                      onPress={() => {
                        setSelectedCountry('');
                        setSelectedCity('');
                        setShowCountryDropdown(false);
                      }}
                    >
                      <Text style={[styles.dropdownMenuItemText, !selectedCountry && styles.dropdownMenuItemTextActive]}>All Countries</Text>
                    </TouchableOpacity>
                    {uniqueCountries.map((country) => (
                      <TouchableOpacity 
                        key={country}
                        style={[styles.dropdownMenuItem, selectedCountry === country && styles.dropdownMenuItemActive]}
                        onPress={() => {
                          setSelectedCountry(country);
                          setSelectedCity('');
                          setShowCountryDropdown(false);
                        }}
                      >
                        <Text style={[styles.dropdownMenuItemText, selectedCountry === country && styles.dropdownMenuItemTextActive]}>{country}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>

            {/* City Dropdown */}
            <View style={styles.dropdownWrapper}>
              <Text style={styles.dropdownLabel}>City</Text>
              <TouchableOpacity 
                style={styles.dropdownSelector} 
                onPress={() => {
                  setShowCityDropdown(!showCityDropdown);
                  setShowCountryDropdown(false);
                }}
              >
                <Text style={styles.dropdownSelectorText} numberOfLines={1}>
                  {selectedCity || 'All Cities'}
                </Text>
                <Ionicons 
                  name={showCityDropdown ? 'chevron-up' : 'chevron-down'} 
                  size={16} 
                  color={Colors.slate600} 
                />
              </TouchableOpacity>
              
              {showCityDropdown && (
                <View style={styles.dropdownMenu}>
                  <ScrollView nestedScrollEnabled style={styles.dropdownMenuList}>
                    <TouchableOpacity 
                      style={[styles.dropdownMenuItem, !selectedCity && styles.dropdownMenuItemActive]}
                      onPress={() => {
                        setSelectedCity('');
                        setShowCityDropdown(false);
                      }}
                    >
                      <Text style={[styles.dropdownMenuItemText, !selectedCity && styles.dropdownMenuItemTextActive]}>All Cities</Text>
                    </TouchableOpacity>
                    {uniqueCities.map((city) => (
                      <TouchableOpacity 
                        key={city}
                        style={[styles.dropdownMenuItem, selectedCity === city && styles.dropdownMenuItemActive]}
                        onPress={() => {
                          setSelectedCity(city);
                          setShowCityDropdown(false);
                        }}
                      >
                        <Text style={[styles.dropdownMenuItemText, selectedCity === city && styles.dropdownMenuItemTextActive]}>{city}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>
          </View>
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={selectedDate || new Date()}
            mode="date"
            display="default"
            accentColor={Colors.emerald}
            textColor={Colors.slate800}
            onChange={(event, date) => {
              setShowDatePicker(false);
              if (date) setSelectedDate(date);
            }}
          />
        )}

        {listData.length === 0 ? <Text style={styles.emptyText}>{t('dash_no_data', 'No data available')}</Text> : listData.map((dayItem, dIndex) => {
          const locKey = `${dayItem.date}-${dayItem.city.trim()}-${dayItem.country.trim()}`;
          const isExpanded = !!expandedLocations[locKey];
          const visibleDetails = (isExpanded ? dayItem.details : dayItem.details?.slice(0, 3)) || [];

          return (
            <View key={dIndex} style={styles.timelineBlock}>
              <View style={styles.timelineHeader}>
                <View style={styles.timelineDateBox}>
                  <Text style={styles.timelineDateDay}>{new Date(dayItem.date).toLocaleDateString('en-US', { day: '2-digit' })}</Text>
                  <Text style={styles.timelineDateMonth}>{new Date(dayItem.date).toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}</Text>
                </View>
                <View style={styles.timelineHeaderInfo}>
                  <Text style={styles.timelineDateFull}>{new Date(dayItem.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric' })}</Text>
                  <Text style={styles.timelineDateTotal}>{dayItem.total_count?.toLocaleString()} recitations</Text>
                </View>
              </View>

              <View style={styles.timelineContentCard}>
                <View style={styles.locationMeta}>
                  <Ionicons name="location" size={18} color={Colors.emerald} />
                  <View style={{ flex: 1, marginLeft: 8 }}>
                    <Text style={styles.locationCity}>{dayItem.city}</Text>
                    <Text style={styles.locationCountry}>{dayItem.country}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.locationTotal}>{dayItem.total_count?.toLocaleString()}</Text>
                    <Text style={styles.locationLogs}>{dayItem.submissions} logs</Text>
                  </View>
                </View>

                {dayItem.details && dayItem.details.length > 0 && (
                  <View style={styles.verticalLineContainer}>
                    <View style={styles.verticalLine} />
                    {visibleDetails.map((det, idx) => (
                      <View key={idx} style={styles.timelineRow}>
                        <View style={styles.timelineNode} />
                        <View style={styles.timelineBubble}>
                          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                            <Text style={styles.timelineName}>{det.name}</Text>
                            <Text style={styles.timelineTime}>{new Date(det.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</Text>
                          </View>
                          <View style={styles.timelineCountBadge}>
                            <Text style={styles.timelineCountBadgeText}>+{det.count?.toLocaleString()} recitations</Text>
                          </View>
                        </View>
                      </View>
                    ))}
                    {dayItem.details.length > 3 && (
                      <TouchableOpacity 
                        style={styles.showMoreBtn} 
                        onPress={() => toggleLocationExpand(locKey)}
                      >
                        <Text style={styles.showMoreText}>
                          {isExpanded ? 'Show Less' : `+ Show ${dayItem.details.length - 3} More logs`}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  return (
    <SafeScreen onRefresh={() => refetch()} refreshing={isFetching}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        <View style={styles.pageHeader}>
          <Text style={styles.pageTitle}>Dashboard</Text>
          <Text style={styles.pageSubtitle}>Live spiritual connection</Text>
        </View>

        {isLoading ? (
          <ActivityIndicator size="large" color={Colors.emerald} style={{ marginTop: 40 }} />
        ) : (
          <>
            {renderGlobalCounter()}
            {renderLeaderboards()}
            {renderBreakdown()}
          </>
        )}
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  pageHeader: { marginBottom: 24, paddingHorizontal: 4 },
  pageTitle: { fontSize: 32, fontWeight: '900', color: Colors.primaryDark, letterSpacing: -0.5 },
  pageSubtitle: { fontSize: 16, color: Colors.slate500, fontWeight: '500', marginTop: 4 },

  heroCard: { borderRadius: 24, padding: 24, marginBottom: 32, shadowColor: Colors.emeraldDark, shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 12 },
  heroHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  heroTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  heroTitle: { fontSize: 12, fontWeight: '800', color: 'rgba(255,255,255,0.8)', letterSpacing: 1 },
  heroRefreshBtn: { padding: 6, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 12 },
  heroMain: { alignItems: 'center', marginBottom: 32 },
  heroCountText: { fontSize: 56, fontWeight: '900', color: 'white', letterSpacing: -1.5 },
  heroBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'white', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, marginTop: 12 },
  heroBadgeText: { fontSize: 13, fontWeight: '800', color: Colors.emeraldDark },
  heroGrid: { flexDirection: 'row', alignItems: 'center' },
  heroGridBox: { flex: 1, alignItems: 'center' },
  heroGridDivider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.2)' },
  heroGridLabel: { fontSize: 9, fontWeight: '800', color: 'rgba(255,255,255,0.6)', letterSpacing: 1, marginBottom: 4 },
  heroGridValue: { fontSize: 22, fontWeight: '900', color: 'white' },
  heroGridValueString: { fontSize: 15, fontWeight: '800', color: 'white' },

  sectionContainer: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 16, paddingHorizontal: 4 },
  sectionTitle: { fontSize: 22, fontWeight: '900', color: Colors.primaryDark, letterSpacing: -0.5 },
  sectionSubtitle: { fontSize: 13, color: Colors.slate500, fontWeight: '500', marginTop: 2 },

  pillScroll: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 8, paddingHorizontal: 4 },
  pill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 24, backgroundColor: '#f1f5f9', borderWidth: 1, borderColor: '#e2e8f0' },
  pillActive: { backgroundColor: Colors.emeraldDark, borderColor: Colors.emeraldDark, shadowColor: Colors.emeraldDark, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
  pillText: { fontSize: 13, fontWeight: '700', color: Colors.slate600 },
  pillTextActive: { color: 'white' },

  dateFilterRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4, marginBottom: 20 },
  dateFilterBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, backgroundColor: 'white', borderRadius: 16, borderWidth: 1, borderColor: '#e2e8f0', shadowColor: '#94a3b8', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  dateFilterBtnActive: { backgroundColor: Colors.emeraldDark, borderColor: Colors.emeraldDark },
  dateFilterText: { fontSize: 14, fontWeight: '700', color: Colors.slate600 },
  dateFilterTextActive: { color: 'white' },
  clearDateBtn: { padding: 8, marginLeft: 8 },

  listCard: { backgroundColor: 'white', borderRadius: 24, padding: 8, shadowColor: '#94a3b8', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 16, elevation: 4 },
  listRow: { flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  rankCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0', justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  rankText: { fontSize: 14, fontWeight: '900', color: Colors.slate400 },
  listInfo: { flex: 1 },
  listName: { fontSize: 15, fontWeight: '800', color: Colors.primaryDark, marginBottom: 4 },
  listLogs: { fontSize: 12, fontWeight: '600', color: Colors.slate500 },
  listRight: { alignItems: 'flex-end' },
  listCount: { fontSize: 16, fontWeight: '900', color: Colors.emeraldDark },
  listCountLabel: { fontSize: 10, fontWeight: '700', color: Colors.slate400, textTransform: 'uppercase' },

  timelineBlock: { marginBottom: 32 },
  timelineHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, paddingHorizontal: 4 },
  timelineDateBox: { backgroundColor: 'white', borderRadius: 12, paddingVertical: 8, paddingHorizontal: 12, alignItems: 'center', shadowColor: '#94a3b8', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 2, marginRight: 16 },
  timelineDateDay: { fontSize: 18, fontWeight: '900', color: Colors.emeraldDark, lineHeight: 20 },
  timelineDateMonth: { fontSize: 10, fontWeight: '800', color: Colors.slate500 },
  timelineHeaderInfo: { flex: 1 },
  timelineDateFull: { fontSize: 15, fontWeight: '800', color: Colors.primaryDark },
  timelineDateTotal: { fontSize: 13, fontWeight: '600', color: Colors.emerald, marginTop: 2 },
  
  timelineContentCard: { backgroundColor: 'white', borderRadius: 24, padding: 20, shadowColor: '#94a3b8', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 16, elevation: 4, marginLeft: 20 },
  locationMeta: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  locationCity: { fontSize: 16, fontWeight: '900', color: Colors.primaryDark },
  locationCountry: { fontSize: 13, fontWeight: '500', color: Colors.slate500, marginTop: 2 },
  locationTotal: { fontSize: 18, fontWeight: '900', color: Colors.emeraldDark },
  locationLogs: { fontSize: 11, fontWeight: '700', color: Colors.slate400, marginTop: 2 },
  
  verticalLineContainer: { position: 'relative', paddingLeft: 10 },
  verticalLine: { position: 'absolute', left: 14, top: 0, bottom: 20, width: 2, backgroundColor: '#e2e8f0', borderRadius: 1 },
  timelineRow: { flexDirection: 'row', marginBottom: 20 },
  timelineNode: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.emerald, marginTop: 12, marginRight: 16, borderWidth: 2, borderColor: 'white', shadowColor: Colors.emerald, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 2 },
  timelineBubble: { flex: 1, backgroundColor: '#f8fafc', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#f1f5f9' },
  timelineName: { fontSize: 14, fontWeight: '800', color: Colors.primaryDark },
  timelineTime: { fontSize: 11, fontWeight: '600', color: Colors.slate400 },
  timelineCountBadge: { alignSelf: 'flex-start', backgroundColor: 'rgba(5, 150, 105, 0.1)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  timelineCountBadgeText: { fontSize: 12, fontWeight: '800', color: Colors.emeraldDark },

  emptyText: { textAlign: 'center', color: Colors.slate400, marginTop: 20, fontSize: 14, fontWeight: '600' },
  showMoreBtn: { paddingVertical: 8, paddingHorizontal: 10, alignSelf: 'flex-start' },
  showMoreText: { fontSize: 12, fontWeight: '800', color: Colors.emerald, textDecorationLine: 'underline' },
  dropdownContainer: { flexDirection: 'row', gap: 12, paddingHorizontal: 4, marginBottom: 16, zIndex: 100 },
  dropdownWrapper: { flex: 1, position: 'relative' },
  dropdownLabel: { fontSize: 11, fontWeight: '800', color: Colors.slate500, marginBottom: 6, textTransform: 'uppercase' },
  dropdownSelector: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 10, backgroundColor: 'white', borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', shadowColor: '#94a3b8', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  dropdownSelectorText: { fontSize: 13, fontWeight: '700', color: Colors.primaryDark, flex: 1, marginRight: 4 },
  dropdownMenu: { position: 'absolute', top: 62, left: 0, right: 0, backgroundColor: 'white', borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', shadowColor: '#94a3b8', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 16, elevation: 8, zIndex: 999, maxHeight: 180 },
  dropdownMenuList: { paddingVertical: 4 },
  dropdownMenuItem: { paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  dropdownMenuItemActive: { backgroundColor: 'rgba(5, 150, 105, 0.08)' },
  dropdownMenuItemText: { fontSize: 13, fontWeight: '600', color: Colors.slate700 },
  dropdownMenuItemTextActive: { color: Colors.emerald, fontWeight: '800' }
});
