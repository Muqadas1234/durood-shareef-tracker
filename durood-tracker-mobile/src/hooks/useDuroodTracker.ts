import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { API_BASE_URL } from '../constants/config';

export interface DuroodEntry {
  id: string;
  name: string;
  count: number;
  country: string;
  city: string;
  created_at: string;
}

export interface CountryStat {
  country: string;
  total_count: number;
  submissions: number;
}

export interface CityStat {
  city: string;
  country: string;
  total_count: number;
  submissions: number;
}

export interface LeaderboardItem {
  name: string;
  country: string;
  city: string;
  total_count: number;
}

export interface TrendItem {
  date: string;
  count: number;
}

export interface DailyLocationDetail {
  name: string;
  count: number;
  created_at: string;
}

export interface DailyLocationStat {
  date: string;
  city: string;
  country: string;
  total_count: number;
  submissions: number;
  reciters: string;
  details?: DailyLocationDetail[];
}

const DEFAULT_API_URL = `${API_BASE_URL.replace(/\/$/, '')}/api`;

// Accurate Screenshot Mock Data
const MOCK_TOTAL_COUNT = 28612;
const MOCK_TOTAL_SUBMISSIONS = 12;

const MOCK_COUNTRY_DATA: CountryStat[] = [
  { country: 'Pakistan', total_count: 26112, submissions: 11 },
  { country: 'Austria', total_count: 2500, submissions: 1 }
];

const MOCK_CITY_DATA: CityStat[] = [
  { city: 'Karachi', country: 'Pakistan', total_count: 22101, submissions: 6 },
  { city: 'Vienna', country: 'Austria', total_count: 2500, submissions: 1 },
  { city: 'Badin', country: 'Pakistan', total_count: 500, submissions: 1 },
  { city: 'Dadu', country: 'Pakistan', total_count: 10, submissions: 1 }
];

const MOCK_LEADERBOARD: LeaderboardItem[] = [
  { name: 'Ali Azlan', country: 'Pakistan', city: 'Karachi', total_count: 10000 },
  { name: 'ali azlan', country: 'Pakistan', city: 'Karachi', total_count: 5000 },
  { name: 'Austria Reciter', country: 'Austria', city: 'Vienna', total_count: 2500 },
  { name: 'Makhdoom Fahim', country: 'Pakistan', city: 'Karachi', total_count: 2000 },
  { name: 'Hina', country: 'Pakistan', city: 'Badin', total_count: 500 },
  { name: 'Sidra', country: 'Pakistan', city: 'Karachi', total_count: 100 },
  { name: 'MobileAppTest', country: 'Pakistan', city: 'Karachi', total_count: 1 }
];

const MOCK_TREND_DATA: TrendItem[] = [
  { date: 'Jun 05', count: 500 },
  { date: 'Jun 06', count: 1200 },
  { date: 'Jun 07', count: 800 },
  { date: 'Jun 08', count: 1500 },
  { date: 'Jun 09', count: 3200 },
  { date: 'Jun 10', count: 4500 },
  { date: 'Jun 11', count: 28612 }
];

const MOCK_DAILY_LOCATION_DATA: DailyLocationStat[] = [
  {
    date: '2026-06-11',
    city: 'Karachi',
    country: 'Pakistan',
    total_count: 22101,
    submissions: 6,
    reciters: 'MobileAppTest, Makhdoom Fahim, Sidra, Ali Azlan, ali azlan',
    details: [
      { name: 'MobileAppTest', count: 1, created_at: '2026-06-11T20:34:00.000Z' },
      { name: 'Makhdoom Fahim', count: 2000, created_at: '2026-06-11T14:44:00.000Z' },
      { name: 'Sidra', count: 100, created_at: '2026-06-11T15:26:00.000Z' },
      { name: 'Ali Azlan', count: 5000, created_at: '2026-06-11T14:24:00.000Z' },
      { name: 'ali azlan', count: 5000, created_at: '2026-06-11T14:16:00.000Z' },
      { name: 'Other Recitations', count: 10000, created_at: '2026-06-11T12:00:00.000Z' }
    ]
  },
  {
    date: '2026-06-11',
    city: 'Badin',
    country: 'Pakistan',
    total_count: 500,
    submissions: 1,
    reciters: 'Hina',
    details: [
      { name: 'Hina', count: 500, created_at: '2026-06-11T18:46:00.000Z' }
    ]
  },
  {
    date: '2026-06-11',
    city: 'Dadu',
    country: 'Pakistan',
    total_count: 10,
    submissions: 1,
    reciters: 'Local Reciter',
    details: [
      { name: 'Local Reciter', count: 10, created_at: '2026-06-11T10:00:00.000Z' }
    ]
  }
];

export function useDuroodTracker() {
  const [apiUrl, setApiUrlState] = useState<string>(DEFAULT_API_URL);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [totalSubmissions, setTotalSubmissions] = useState<number>(0);
  const [recentEntries, setRecentEntries] = useState<DuroodEntry[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardItem[]>([]);
  const [countryData, setCountryData] = useState<CountryStat[]>([]);
  const [cityData, setCityData] = useState<CityStat[]>([]);
  const [trendData, setTrendData] = useState<TrendItem[]>([]);
  const [dailyLocationData, setDailyLocationData] = useState<DailyLocationStat[]>([]);
  
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);
  
  const [isTableMissing, setIsTableMissing] = useState<boolean>(false);
  const [dbErrorType, setDbErrorType] = useState<'connection_refused' | 'auth_failed' | 'db_missing' | 'table_missing' | 'generic' | null>(null);

  // Load API URL from Storage
  useEffect(() => {
    AsyncStorage.getItem('durood_tracker_api_url').then((savedUrl) => {
      if (savedUrl) {
        setApiUrlState(savedUrl);
      }
    });
  }, []);

  const changeApiUrl = async (newUrl: string) => {
    setApiUrlState(newUrl);
    await AsyncStorage.setItem('durood_tracker_api_url', newUrl);
  };

  // Fetch data from local backend API `/api/durood`
  const fetchDashboardData = useCallback(async (customUrl?: string) => {
    const url = customUrl || apiUrl;
    setError(null);
    try {
      const response = await axios.get(`${url}/durood`, { timeout: 4000 });
      const data = response.data;
      
      if (data.success) {
        setTotalCount(data.totalCount);
        setTotalSubmissions(data.totalSubmissions);
        setCountryData(data.countryData || []);
        setCityData(data.cityData || []);
        setLeaderboard(data.leaderboard || []);
        setRecentEntries(data.recentEntries || []);
        setTrendData(data.trendData || []);
        setDailyLocationData(data.dailyLocationData || []);
        setIsTableMissing(false);
        setDbErrorType(null);
        setIsDemoMode(false);
      } else {
        if (data.databaseReady === false) {
          setError(data.error);
          if (data.errorType === 'table_missing') {
            setIsTableMissing(true);
            setDbErrorType('table_missing');
          } else if (data.errorType === 'connection_refused') {
            setDbErrorType('connection_refused');
          } else if (data.errorType === 'auth_failed') {
            setDbErrorType('auth_failed');
          } else if (data.errorType === 'db_missing') {
            setDbErrorType('db_missing');
          } else {
            setDbErrorType('generic');
          }
        } else {
          throw new Error(data.error || 'Failed to parse database statistics');
        }
      }
    } catch (err: any) {
      console.warn('PostgreSQL fetch error:', err.message);
      setError(err.message || 'Failed to connect to API');
      setDbErrorType('connection_refused');
    } finally {
      setLoading(false);
    }
  }, [apiUrl]);

  const loadDemoFallback = () => {
    setIsDemoMode(true);
    setTotalCount(MOCK_TOTAL_COUNT);
    setTotalSubmissions(MOCK_TOTAL_SUBMISSIONS);
    setCountryData(MOCK_COUNTRY_DATA);
    setCityData(MOCK_CITY_DATA);
    setLeaderboard(MOCK_LEADERBOARD);
    setTrendData(MOCK_TREND_DATA);
    setDailyLocationData(MOCK_DAILY_LOCATION_DATA);
  };

  // Update state elements in real-time when a new entry is submitted client-side (optimistic updates)
  const handleIncomingEntry = useCallback((entry: DuroodEntry) => {
    setTotalCount(prev => prev + entry.count);
    setTotalSubmissions(prev => prev + 1);

    setRecentEntries(prev => {
      const updated = [entry, ...prev];
      return updated.slice(0, 20);
    });

    setCountryData(prev => {
      const exists = prev.find(c => c.country.toLowerCase() === entry.country.toLowerCase());
      let updated: CountryStat[];
      if (exists) {
        updated = prev.map(c => 
          c.country.toLowerCase() === entry.country.toLowerCase()
            ? { ...c, total_count: Number(c.total_count) + entry.count, submissions: Number(c.submissions) + 1 }
            : c
        );
      } else {
        updated = [...prev, { country: entry.country, total_count: entry.count, submissions: 1 }];
      }
      return updated.sort((a, b) => b.total_count - a.total_count);
    });

    setCityData(prev => {
      const exists = prev.find(c => 
        c.city.toLowerCase() === entry.city.toLowerCase() && 
        c.country.toLowerCase() === entry.country.toLowerCase()
      );
      let updated: CityStat[];
      if (exists) {
        updated = prev.map(c => 
          c.city.toLowerCase() === entry.city.toLowerCase() && c.country.toLowerCase() === entry.country.toLowerCase()
            ? { ...c, total_count: Number(c.total_count) + entry.count, submissions: Number(c.submissions) + 1 }
            : c
        );
      } else {
        updated = [...prev, { city: entry.city, country: entry.country, total_count: entry.count, submissions: 1 }];
      }
      return updated.sort((a, b) => b.total_count - a.total_count).slice(0, 15);
    });

    setLeaderboard(prev => {
      const exists = prev.find(l => 
        l.name.toLowerCase() === entry.name.toLowerCase() &&
        l.city.toLowerCase() === entry.city.toLowerCase() &&
        l.country.toLowerCase() === entry.country.toLowerCase()
      );
      let updated: LeaderboardItem[];
      if (exists) {
        updated = prev.map(l => 
          l.name.toLowerCase() === entry.name.toLowerCase() &&
          l.city.toLowerCase() === entry.city.toLowerCase() &&
          l.country.toLowerCase() === entry.country.toLowerCase()
            ? { ...l, total_count: Number(l.total_count) + entry.count }
            : l
        );
      } else {
        updated = [...prev, { name: entry.name, country: entry.country, city: entry.city, total_count: entry.count }];
      }
      return updated.sort((a, b) => b.total_count - a.total_count).slice(0, 10);
    });

    setTrendData(prev => {
      const todayString = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      return prev.map(item => 
        item.date === todayString
          ? { ...item, count: item.count + entry.count }
          : item
      );
    });
  }, []);

  // Setup data fetching interval (polling every 5 seconds)
  useEffect(() => {
    fetchDashboardData();
    const pollingInterval = setInterval(() => {
      fetchDashboardData();
    }, 5000);

    return () => clearInterval(pollingInterval);
  }, [fetchDashboardData]);

  // Submit recitation count
  const submitDurood = async (name: string, count: number, country: string, city: string) => {
    setSubmitting(true);
    setError(null);

    // Cache user profile detail locally
    await AsyncStorage.setItem('durood_tracker_name', name);
    await AsyncStorage.setItem('durood_tracker_country', country);
    await AsyncStorage.setItem('durood_tracker_city', city);

    // If in demo mode, do an optimistic offline update to demo states instead of trying to hit api
    if (isDemoMode) {
      setTimeout(() => {
        const dummyEntry: DuroodEntry = {
          id: Math.random().toString(),
          name,
          count,
          country,
          city,
          created_at: new Date().toISOString()
        };
        handleIncomingEntry(dummyEntry);
        
        // Also add to mock location breakdown
        setDailyLocationData(prev => {
          const today = new Date().toISOString().split('T')[0];
          const exists = prev.find(item => item.date === today && item.city.toLowerCase() === city.toLowerCase() && item.country.toLowerCase() === country.toLowerCase());
          if (exists) {
            return prev.map(item => 
              item.date === today && item.city.toLowerCase() === city.toLowerCase() && item.country.toLowerCase() === country.toLowerCase()
                ? {
                    ...item,
                    total_count: item.total_count + count,
                    submissions: item.submissions + 1,
                    details: [{ name, count, created_at: new Date().toISOString() }, ...(item.details || [])]
                  }
                : item
            );
          } else {
            return [
              {
                date: today,
                city,
                country,
                total_count: count,
                submissions: 1,
                reciters: name,
                details: [{ name, count, created_at: new Date().toISOString() }]
              },
              ...prev
            ];
          }
        });

        setSubmitting(false);
      }, 500);
      return { success: true, data: {} as any };
    }

    const payload = {
      name: name.trim(),
      count: Number(count),
      country: country.trim(),
      city: city.trim(),
    };

    try {
      const res = await axios.post(`${apiUrl}/durood`, payload, { timeout: 4000 });
      const data = res.data;
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to log recitation count on server.');
      }

      // Optimistically insert locally so it renders immediately
      handleIncomingEntry(data.data);
      setSubmitting(false);
      fetchDashboardData();
      return { success: true, data: data.data as DuroodEntry };
    } catch (err: any) {
      console.error('Submission error:', err.message);
      const errMsg = err.response?.data?.error || err.message || 'Failed to submit count to database.';
      setError(errMsg);
      setSubmitting(false);
      return { success: false, error: errMsg };
    }
  };

  return {
    apiUrl,
    changeApiUrl,
    totalCount,
    totalSubmissions,
    recentEntries,
    leaderboard,
    countryData,
    cityData,
    trendData,
    dailyLocationData,
    loading,
    submitting,
    error,
    isDemoMode,
    isTableMissing,
    dbErrorType,
    submitDurood,
    refreshData: () => fetchDashboardData()
  };
}
