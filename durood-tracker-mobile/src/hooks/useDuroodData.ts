import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchDashboard, submitDurood } from '@/api/durood';
import { POLLING_INTERVAL_MS } from '@/constants/config';
import { persistDashboardCache } from '@/store/queryClient';
import { useApiStore } from '@/store/apiStore';
import { saveUserProfile, getCachedDashboard } from '@/utils/storage';
import type { DuroodEntry, SubmitPayload } from '@/types/durood';

export function useDashboardData() {
  const setConnection = useApiStore((s) => s.setConnection);
  const setLastSynced = useApiStore((s) => s.setLastSynced);

  return useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      try {
        const data = await fetchDashboard();

        if (data.success) {
          await persistDashboardCache(data);
          setConnection(true, true, null);
          setLastSynced(Date.now());
          return data;
        }

        setConnection(true, false, data.error || 'Database not ready');
        throw new Error(data.error || 'Database not ready');
      } catch (err) {
        const cached = await getCachedDashboard();
        if (cached?.success) {
          setConnection(false, true, err instanceof Error ? err.message : 'Using cached data');
          return cached;
        }

        setConnection(false, false, err instanceof Error ? err.message : 'Connection failed');
        throw err;
      }
    },
    refetchInterval: POLLING_INTERVAL_MS,
    refetchIntervalInBackground: true,
    placeholderData: (prev) => prev,
    retry: 2,
  });
}

export function useSubmitDurood() {
  const queryClient = useQueryClient();
  const setConnection = useApiStore((s) => s.setConnection);
  const setLastSynced = useApiStore((s) => s.setLastSynced);

  return useMutation({
    mutationFn: async (payload: SubmitPayload) => {
      await saveUserProfile(payload.name, payload.country, payload.city);
      const result = await submitDurood(payload);
      if (!result.success || !result.data) {
        throw new Error(result.error || 'Submission failed');
      }
      return result.data;
    },
    onSuccess: (entry: DuroodEntry) => {
      setConnection(true, true, null);
      setLastSynced(Date.now());

      queryClient.setQueryData(['dashboard'], (old: Awaited<ReturnType<typeof fetchDashboard>> | undefined) => {
        if (!old?.success) return old;
        return applyOptimisticUpdate(old, entry);
      });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err) => {
      setConnection(false, false, err instanceof Error ? err.message : 'Submit failed');
    },
  });
}

function applyOptimisticUpdate(
  data: Awaited<ReturnType<typeof fetchDashboard>>,
  entry: DuroodEntry,
) {
  const countryData = [...(data.countryData || [])];
  const cityData = [...(data.cityData || [])];
  const leaderboard = [...(data.leaderboard || [])];
  const recentEntries = [entry, ...(data.recentEntries || [])].slice(0, 20);
  const trendData = [...(data.trendData || [])];

  const countryIdx = countryData.findIndex((c) => c.country.toLowerCase() === entry.country.toLowerCase());
  if (countryIdx >= 0) {
    countryData[countryIdx] = {
      ...countryData[countryIdx],
      total_count: countryData[countryIdx].total_count + entry.count,
      submissions: countryData[countryIdx].submissions + 1,
    };
  } else {
    countryData.push({ country: entry.country, total_count: entry.count, submissions: 1 });
  }
  countryData.sort((a, b) => b.total_count - a.total_count);

  const cityIdx = cityData.findIndex(
    (c) => c.city.toLowerCase() === entry.city.toLowerCase() && c.country.toLowerCase() === entry.country.toLowerCase(),
  );
  if (cityIdx >= 0) {
    cityData[cityIdx] = {
      ...cityData[cityIdx],
      total_count: cityData[cityIdx].total_count + entry.count,
      submissions: cityData[cityIdx].submissions + 1,
    };
  } else {
    cityData.push({ city: entry.city, country: entry.country, total_count: entry.count, submissions: 1 });
  }
  cityData.sort((a, b) => b.total_count - a.total_count).slice(0, 15);

  const leadIdx = leaderboard.findIndex(
    (l) =>
      l.name.toLowerCase() === entry.name.toLowerCase() &&
      l.city.toLowerCase() === entry.city.toLowerCase() &&
      l.country.toLowerCase() === entry.country.toLowerCase(),
  );
  if (leadIdx >= 0) {
    leaderboard[leadIdx] = { ...leaderboard[leadIdx], total_count: leaderboard[leadIdx].total_count + entry.count };
  } else {
    leaderboard.push({ name: entry.name, country: entry.country, city: entry.city, total_count: entry.count });
  }
  leaderboard.sort((a, b) => b.total_count - a.total_count).slice(0, 10);

  const todayString = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const trendIdx = trendData.findIndex((t) => t.date === todayString);
  if (trendIdx >= 0) {
    trendData[trendIdx] = { ...trendData[trendIdx], count: trendData[trendIdx].count + entry.count };
  }

  return {
    ...data,
    totalCount: (data.totalCount || 0) + entry.count,
    totalSubmissions: (data.totalSubmissions || 0) + 1,
    countryData,
    cityData,
    leaderboard,
    recentEntries,
    trendData,
  };
}
