import { useState, useEffect, useCallback } from 'react';
import { CONFIG } from '@/constants/config';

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

// In-memory persistent cache for user profile during app lifecycle
const sessionProfile = {
  name: '',
  country: '',
  city: '',
};

export function useMobileDuroodTracker() {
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
  const [dbErrorType, setDbErrorType] = useState<string | null>(null);

  // Profile management helpers
  const getProfile = useCallback(() => {
    return { ...sessionProfile };
  }, []);

  const saveProfile = useCallback((name: string, country: string, city: string) => {
    sessionProfile.name = name;
    sessionProfile.country = country;
    sessionProfile.city = city;
  }, []);

  // Fetch stats from Next.js server
  const fetchDashboardData = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch(`${CONFIG.API_BASE_URL}/api/durood`);
      if (!res.ok) {
        throw new Error(`API returned status ${res.status}`);
      }
      
      const data = await res.json();
      
      if (data.success) {
        setTotalCount(data.totalCount || 0);
        setTotalSubmissions(data.totalSubmissions || 0);
        setCountryData(data.countryData || []);
        setCityData(data.cityData || []);
        setLeaderboard(data.leaderboard || []);
        setRecentEntries(data.recentEntries || []);
        setTrendData(data.trendData || []);
        setDailyLocationData(data.dailyLocationData || []);
        setDbErrorType(null);
      } else {
        throw new Error(data.error || 'Failed to fetch database stats.');
      }
    } catch (err: any) {
      console.warn('API fetch error:', err);
      setError(err instanceof Error ? err.message : 'Connection failed. Check your internet or API server.');
      setDbErrorType('connection_refused');
    } finally {
      setLoading(false);
    }
  }, []);

  // Setup polling
  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(() => {
      fetchDashboardData();
    }, CONFIG.POLLING_INTERVAL);

    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  // Submit count to server
  const submitDurood = async (name: string, count: number, country: string, city: string) => {
    setSubmitting(true);
    setError(null);

    // Save profile locally
    saveProfile(name, country, city);

    const payload = {
      name: name.trim(),
      count: Number(count),
      country: country.trim(),
      city: city.trim(),
    };

    try {
      const res = await fetch(`${CONFIG.API_BASE_URL}/api/durood`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();
      
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to log recitation count on server.');
      }

      // Refresh data instantly to show the new count
      await fetchDashboardData();
      setSubmitting(false);
      return { success: true, data: data.data as DuroodEntry };
    } catch (err: any) {
      console.warn('Submission error:', err);
      const errMsg = err instanceof Error ? err.message : 'Failed to submit count to database.';
      setError(errMsg);
      setSubmitting(false);
      return { success: false, error: errMsg };
    }
  };

  return {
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
    dbErrorType,
    getProfile,
    submitDurood,
    refreshData: fetchDashboardData
  };
}
