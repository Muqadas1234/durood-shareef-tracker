import { create } from 'zustand';

interface ApiState {
  isLive: boolean;
  databaseReady: boolean;
  lastSyncedAt: number | null;
  apiBaseUrl: string;
  connectionError: string | null;
  setConnection: (live: boolean, databaseReady: boolean, error?: string | null) => void;
  setLastSynced: (timestamp: number) => void;
}

export const useApiStore = create<ApiState>()((set) => ({
  isLive: false,
  databaseReady: false,
  lastSyncedAt: null,
  apiBaseUrl: '',
  connectionError: null,
  setConnection: (isLive, databaseReady, connectionError = null) =>
    set({ isLive, databaseReady, connectionError }),
  setLastSynced: (lastSyncedAt) => set({ lastSyncedAt }),
}));
