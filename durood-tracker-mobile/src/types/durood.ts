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

export interface DashboardResponse {
  success: boolean;
  databaseReady?: boolean;
  totalCount?: number;
  totalSubmissions?: number;
  countryData?: CountryStat[];
  cityData?: CityStat[];
  leaderboard?: LeaderboardItem[];
  recentEntries?: DuroodEntry[];
  trendData?: TrendItem[];
  dailyLocationData?: DailyLocationStat[];
  errorType?: string;
  error?: string;
}

export interface SubmitPayload {
  name: string;
  count: number;
  country: string;
  city: string;
  message?: string;
}

export interface SubmitResponse {
  success: boolean;
  data?: DuroodEntry;
  error?: string;
}

export type Language = 'en' | 'ur' | 'sd';
