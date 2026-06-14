import { QueryClient } from '@tanstack/react-query';
import { cacheDashboard, getCachedDashboard } from '@/utils/storage';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 4000,
      gcTime: 1000 * 60 * 30,
      retry: 2,
      refetchOnReconnect: true,
    },
  },
});

export async function hydrateDashboardCache(): Promise<void> {
  const cached = await getCachedDashboard();
  if (cached?.success) {
    queryClient.setQueryData(['dashboard'], cached);
  }
}

export async function persistDashboardCache(data: unknown): Promise<void> {
  await cacheDashboard(data as Parameters<typeof cacheDashboard>[0]);
}
