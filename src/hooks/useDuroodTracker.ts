'use client';

import { useState, useEffect, useCallback } from 'react';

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

export function useDuroodTracker() {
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
  
  const [isTableMissing, setIsTableMissing] = useState<boolean>(false);
  const [dbErrorType, setDbErrorType] = useState<'connection_refused' | 'auth_failed' | 'db_missing' | 'table_missing' | 'generic' | null>(null);


  // Fetch data from local backend API `/api/durood`
  const fetchDashboardData = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch('/api/durood');
      if (!res.ok) {
        throw new Error(`API returned status ${res.status}`);
      }
      
      const data = await res.json();
      
      if (data.success) {
        setTotalCount(data.totalCount);
        setTotalSubmissions(data.totalSubmissions);
        setCountryData(data.countryData);
        setCityData(data.cityData);
        setLeaderboard(data.leaderboard);
        setRecentEntries(data.recentEntries);
        setTrendData(data.trendData);
        setDailyLocationData(data.dailyLocationData || []);
        setIsTableMissing(false);
        setDbErrorType(null);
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
    } catch (err: unknown) {
      console.error('PostgreSQL query error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch tracker data from local PostgreSQL database.');
      setDbErrorType('generic');
    } finally {
      setLoading(false);
    }
  }, []);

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
    const timer = setTimeout(() => {
      fetchDashboardData();
    }, 0);

    const pollingInterval = setInterval(() => {
      fetchDashboardData();
    }, 5000);

    return () => {
      clearTimeout(timer);
      clearInterval(pollingInterval);
    };
  }, [fetchDashboardData]);

  // Submit recitation count
  const submitDurood = async (name: string, count: number, country: string, city: string) => {
    setSubmitting(true);
    setError(null);

    // Cache user profile detail locally
    if (typeof window !== 'undefined') {
      localStorage.setItem('durood_tracker_name', name);
      localStorage.setItem('durood_tracker_country', country);
      localStorage.setItem('durood_tracker_city', city);
    }

    const payload = {
      name: name.trim(),
      count: Number(count),
      country: country.trim(),
      city: city.trim(),
    };

    try {
      const res = await fetch('/api/durood', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();
      
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to log recitation count on server.');
      }

      // Optimistically insert locally so it renders immediately
      handleIncomingEntry(data.data);
      setSubmitting(false);
      return { success: true, data: data.data as DuroodEntry };
    } catch (err: unknown) {
      console.error('Submission error:', err);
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
    isTableMissing,
    dbErrorType,
    submitDurood,
    refreshData: fetchDashboardData
  };
}
